import type { DocumentAnalysis } from "./schemas";
import type { ReviewItem as ReviewItemTable } from "@/db/schema/review-items";

/**
 * Merge human review decisions with AI analysis to produce final results
 * 
 * This function takes the original AI analysis and applies human review decisions:
 * - Approved: Keep the AI suggestion as-is
 * - Rejected: Remove or mark the item as rejected
 * - Corrected: Replace AI suggestion with human correction
 */
export function mergeReviewDecisions(
  originalAnalysis: DocumentAnalysis,
  reviewItems: Array<
    Pick<
      ReviewItemTable,
      | "id"
      | "itemType"
      | "aiSuggestion"
      | "humanDecision"
      | "humanCorrections"
    >
  >
): DocumentAnalysis {
  // Create a deep copy to avoid mutating original
  const mergedAnalysis: DocumentAnalysis = JSON.parse(
    JSON.stringify(originalAnalysis)
  );

  // Track which items were reviewed
  const reviewedEntityIds = new Set<string>();
  let classificationReviewed = false;
  let sentimentReviewed = false;

  // Apply review decisions
  for (const reviewItem of reviewItems) {
    const { itemType, humanDecision, humanCorrections, aiSuggestion } =
      reviewItem;

    if (!humanDecision) {
      // Skip items that haven't been reviewed yet
      continue;
    }

    switch (itemType) {
      case "entity": {
        const entitySuggestion = aiSuggestion as any;
        const entityId = entitySuggestion?.id;

        if (!entityId) break;

        reviewedEntityIds.add(entityId);
        const entityIndex = mergedAnalysis.entities.findIndex(
          (e) => (e as any).id === entityId
        );

        if (entityIndex === -1) break;

        if (humanDecision === "approved") {
          // Keep AI suggestion, but mark as human-approved
          mergedAnalysis.entities[entityIndex] = {
            ...mergedAnalysis.entities[entityIndex],
            confidence: 1.0, // Boost confidence since human approved
            humanVerified: true,
          } as any;
        } else if (humanDecision === "rejected") {
          // Remove the entity from final results
          mergedAnalysis.entities.splice(entityIndex, 1);
        } else if (humanDecision === "corrected" && humanCorrections) {
          // Replace with human correction
          mergedAnalysis.entities[entityIndex] = {
            ...humanCorrections,
            confidence: 1.0, // Human corrections are 100% confident
            humanVerified: true,
            originalAiSuggestion: entitySuggestion,
          } as any;
        }
        break;
      }

      case "classification": {
        classificationReviewed = true;

        if (humanDecision === "approved") {
          // Keep AI classification with boosted confidence
          mergedAnalysis.classification = {
            ...mergedAnalysis.classification,
            confidence: 1.0,
            humanVerified: true,
          } as any;
        } else if (humanDecision === "corrected" && humanCorrections) {
          // Replace with human correction
          mergedAnalysis.classification = {
            ...humanCorrections,
            confidence: 1.0,
            humanVerified: true,
            originalAiSuggestion: aiSuggestion,
          } as any;
        } else if (humanDecision === "rejected") {
          // Mark as uncertain/other
          mergedAnalysis.classification = {
            ...mergedAnalysis.classification,
            type: "other",
            confidence: 0,
            humanVerified: true,
            rejected: true,
          } as any;
        }
        break;
      }

      case "sentiment": {
        sentimentReviewed = true;

        if (humanDecision === "approved") {
          // Keep AI sentiment with boosted confidence
          mergedAnalysis.sentiment = {
            ...mergedAnalysis.sentiment,
            confidence: 1.0,
            humanVerified: true,
          } as any;
        } else if (humanDecision === "corrected" && humanCorrections) {
          // Replace with human correction
          mergedAnalysis.sentiment = {
            ...humanCorrections,
            confidence: 1.0,
            humanVerified: true,
            originalAiSuggestion: aiSuggestion,
          } as any;
        } else if (humanDecision === "rejected") {
          // Mark as neutral/uncertain
          mergedAnalysis.sentiment = {
            ...mergedAnalysis.sentiment,
            score: "neutral",
            confidence: 0,
            humanVerified: true,
            rejected: true,
          } as any;
        }
        break;
      }
    }
  }

  // Recalculate overall confidence based on human review
  const hasHumanReview = reviewItems.some((item) => item.humanDecision);
  if (hasHumanReview) {
    // Calculate new confidence score
    const entityConfidences = mergedAnalysis.entities.map((e) => e.confidence);
    const avgEntityConfidence =
      entityConfidences.length > 0
        ? entityConfidences.reduce((sum, c) => sum + c, 0) /
          entityConfidences.length
        : 1.0;

    const classificationConfidence = mergedAnalysis.classification.confidence;
    const sentimentConfidence = mergedAnalysis.sentiment.confidence;

    // Weighted average (classification is most important)
    mergedAnalysis.overallConfidence = Math.min(
      classificationConfidence * 0.4 +
        sentimentConfidence * 0.3 +
        avgEntityConfidence * 0.3,
      1.0
    );
  }

  return mergedAnalysis;
}

/**
 * Get a summary of review decisions for reporting
 */
export function getReviewSummary(
  reviewItems: Array<
    Pick<ReviewItemTable, "itemType" | "humanDecision" | "confidenceScore">
  >
) {
  const summary = {
    total: reviewItems.length,
    approved: 0,
    rejected: 0,
    corrected: 0,
    avgConfidenceImprovement: 0,
  };

  let totalConfidenceGain = 0;

  for (const item of reviewItems) {
    if (item.humanDecision === "approved") summary.approved++;
    if (item.humanDecision === "rejected") summary.rejected++;
    if (item.humanDecision === "corrected") summary.corrected++;

    // Calculate confidence improvement (human review brings it to 1.0)
    if (item.humanDecision) {
      totalConfidenceGain += 1.0 - (item.confidenceScore || 0);
    }
  }

  summary.avgConfidenceImprovement =
    summary.total > 0 ? totalConfidenceGain / summary.total : 0;

  return summary;
}

/**
 * Validate that all review items have been decided
 */
export function areAllItemsReviewed(
  reviewItems: Array<Pick<ReviewItemTable, "humanDecision">>
): boolean {
  return reviewItems.every((item) => item.humanDecision !== null);
}

/**
 * Extract final data for downstream systems
 * 
 * This creates a clean output format for systems that consume the analyzed data
 */
export function extractFinalData(analysis: DocumentAnalysis) {
  return {
    // Entities grouped by type
    entities: {
      people: analysis.entities.filter((e) => e.type === "person"),
      organizations: analysis.entities.filter((e) => e.type === "organization"),
      dates: analysis.entities.filter((e) => e.type === "date"),
      amounts: analysis.entities.filter((e) => e.type === "amount"),
      locations: analysis.entities.filter((e) => e.type === "location"),
      other: analysis.entities.filter(
        (e) =>
          !["person", "organization", "date", "amount", "location"].includes(
            e.type
          )
      ),
    },

    // Document metadata
    classification: {
      type: analysis.classification.type,
      categories: analysis.classification.categories,
      confidence: analysis.classification.confidence,
    },

    // Sentiment
    sentiment: {
      score: analysis.sentiment.score,
      confidence: analysis.sentiment.confidence,
    },

    // Summary information
    summary: analysis.summary,
    keyPoints: analysis.keyPoints,

    // Quality metrics
    overallConfidence: analysis.overallConfidence,
    humanReviewed: (analysis as any).humanVerified || false,
    reviewedEntities: analysis.entities.filter((e: any) => e.humanVerified)
      .length,
  };
}

