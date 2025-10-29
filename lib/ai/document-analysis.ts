import { generateObject } from "ai";
import { analysisModel } from "./config";
import {
  documentAnalysisSchema,
  type DocumentAnalysis,
  type ReviewItem,
} from "./schemas";
import { createReviewItemId } from "@/db/utils";
import { getCustomAnalysisPrompt } from "@/lib/document-templates";

/**
 * Analyze a document using AI SDK
 * 
 * This performs comprehensive analysis including:
 * - Entity extraction (people, dates, amounts, etc.)
 * - Document classification
 * - Sentiment analysis
 * - Key points extraction
 * - Confidence scoring
 * 
 * @param text - The extracted text from the document
 * @param filename - The document filename
 * @param documentType - Optional document type for targeted analysis
 * @param customInstructions - Optional custom instructions from user
 */
export async function analyzeDocument(
  text: string,
  filename: string,
  documentType?: string,
  customInstructions?: string
): Promise<{
  analysis: DocumentAnalysis;
  needsReview: boolean;
  reviewItems: ReviewItem[];
}> {
  try {
    // Get custom analysis guidance based on document type
    const templateGuidance = getCustomAnalysisPrompt(documentType, customInstructions);
    
    // Valid entity types from our schema
    const validEntityTypes = [
      "person", "organization", "location", "date", "amount",
      "email", "phone", "invoice_number", "contract_number", "other"
    ];
    
    // Use AI SDK to generate structured analysis with response validation disabled
    // We'll validate manually to provide better error messages
    const { object: rawAnalysis } = await generateObject({
      model: analysisModel,
      schema: documentAnalysisSchema,
      prompt: `Analyze the following document and extract key information.

Document filename: ${filename}
${documentType ? `Document type: ${documentType}` : ''}

Document content:
${text}

${templateGuidance}

Please provide:
1. Entities: Extract all important entities (people, organizations, dates, amounts, etc.)
   - IMPORTANT: Only use these entity types: person, organization, location, date, amount, email, phone, invoice_number, contract_number, or other
   - For each entity, provide a confidence score and explain your confidence reasoning
   - If text is ambiguous (e.g., "john maybe jane"), note the ambiguity
   - If format is unclear (e.g., "sometime next week"), explain what's missing
   - Suggest what kind of correction would be helpful (e.g., "Specific date in YYYY-MM-DD format")

2. Classification: Determine the document type and categories
   - Explain your reasoning for the classification
   - If uncertain, explain what information would help classify it better
   - If you cannot determine the classification, set it to "other" and explain why

3. Sentiment: Analyze the overall sentiment and tone
   - Provide reasoning for your sentiment assessment
   - Note any mixed signals or contradictions

4. Summary: Brief, clear summary of the document (2-3 sentences)

5. Key Points: Main points or findings (bullet list)

6. Overall Confidence: How confident you are in this analysis (0-1)

IMPORTANT CONFIDENCE GUIDELINES:
- Assign LOW confidence (< 0.6) if:
  * Text contains "maybe", "possibly", "unclear", "TBD", "?"
  * Multiple options given ("A or B", "either X or Y")
  * Dates are relative ("next week") without specific dates
  * Amounts have ranges or approximations ("$5000-7000", "approx $500")
  * Names are ambiguous or incomplete
  
- Assign MEDIUM confidence (0.6-0.8) if:
  * Information is present but formatting is non-standard
  * Context suggests meaning but it's not explicit
  
- Assign HIGH confidence (> 0.8) only if:
  * Information is clear, specific, and unambiguous
  * Proper formatting is used
  * No conflicting information present

Be thorough and honest about uncertainty - it's better to flag something for review than to be overconfident.`,
    });

    // Filter out invalid entity types that might cause schema validation issues
    const analysis = {
      ...rawAnalysis,
      entities: rawAnalysis.entities.filter((entity) => {
        if (!validEntityTypes.includes(entity.type)) {
          console.warn(`Filtering out invalid entity type: ${entity.type}. Valid types are: ${validEntityTypes.join(", ")}`);
          return false;
        }
        return true;
      }),
    };

    console.log(`Analysis complete: ${analysis.entities.length} entities extracted, confidence: ${(analysis.overallConfidence * 100).toFixed(1)}%`);

    // Determine if human review is needed based on confidence threshold
    const confidenceThreshold = 0.8;
    const needsReview = analysis.overallConfidence < confidenceThreshold;

    // Generate review items for low-confidence elements
    const reviewItems: ReviewItem[] = [];

    // Check entities with low confidence
    for (const entity of analysis.entities) {
      if (entity.confidence < confidenceThreshold) {
        const confidencePercent = (entity.confidence * 100).toFixed(1);
        const entityTypeLabel = entity.type.replace("_", " ");
        
        reviewItems.push({
          id: createReviewItemId(),
          type: "entity",
          originalValue: null,
          aiSuggestion: entity,
          confidenceScore: entity.confidence,
          reason: `${entityTypeLabel} "${entity.value}" has low confidence (${confidencePercent}%)`,
          explanation: entity.confidenceReason 
            ? `AI extracted ${entityTypeLabel}: "${entity.value}". ${entity.confidenceReason}`
            : `AI extracted ${entityTypeLabel}: "${entity.value}" but is only ${confidencePercent}% confident. ${entity.ambiguityNote || "The text may be ambiguous or unclear."}`,
          whatToLookFor: entity.ambiguityNote 
            ? `Review the original text and clarify: ${entity.ambiguityNote}`
            : `Verify this ${entityTypeLabel} is correct and properly formatted.`,
          suggestedAction: entity.suggestedCorrection || "Verify, correct format, or provide the accurate value",
          exampleCorrection: entity.suggestedCorrection,
        });
      }
    }

    // Check classification confidence
    if (analysis.classification.confidence < confidenceThreshold) {
      const confidencePercent = (analysis.classification.confidence * 100).toFixed(1);
      const classType = analysis.classification.type;
      
      reviewItems.push({
        id: createReviewItemId(),
        type: "classification",
        originalValue: null,
        aiSuggestion: analysis.classification,
        confidenceScore: analysis.classification.confidence,
        reason: `Document classification "${classType}" has low confidence (${confidencePercent}%)`,
        explanation: analysis.classification.reasoning
          ? `AI classified this as "${classType}". ${analysis.classification.reasoning}`
          : `AI classified this as "${classType}" with ${confidencePercent}% confidence. The document type may be ambiguous or contain mixed characteristics.`,
        whatToLookFor: `Review the document structure and content to confirm it's a "${classType}" or determine the correct type.`,
        suggestedAction: classType === "other" 
          ? "Select the correct document type from the available options"
          : `Confirm this is a "${classType}" or choose a different classification`,
        exampleCorrection: `Examples: invoice, contract, receipt, letter, report, form, email`,
      });
    }

    // Check sentiment confidence
    if (analysis.sentiment.confidence < confidenceThreshold) {
      const confidencePercent = (analysis.sentiment.confidence * 100).toFixed(1);
      const sentimentLabel = analysis.sentiment.sentiment;
      
      reviewItems.push({
        id: createReviewItemId(),
        type: "sentiment",
        originalValue: null,
        aiSuggestion: analysis.sentiment,
        confidenceScore: analysis.sentiment.confidence,
        reason: `Sentiment analysis has low confidence (${confidencePercent}%)`,
        explanation: analysis.sentiment.reasoning
          ? `AI assessed sentiment as "${sentimentLabel}". ${analysis.sentiment.reasoning}`
          : `AI assessed sentiment as "${sentimentLabel}" with ${confidencePercent}% confidence. The tone may be mixed or unclear.`,
        whatToLookFor: `Review the overall tone and language to confirm the sentiment is "${sentimentLabel}" or identify a different sentiment.`,
        suggestedAction: `Confirm sentiment or choose: positive, negative, neutral, or mixed`,
        exampleCorrection: `Consider the overall tone, word choice, and emotional indicators in the text.`,
      });
    }

    return {
      analysis,
      needsReview,
      reviewItems,
    };
  } catch (error) {
    console.error("Document analysis error:", error);
    
    // Log the full error for debugging
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });
    }
    
    throw new Error(
      `Failed to analyze document: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Quick entity extraction (faster, less detailed)
 */
export async function extractEntitiesQuick(text: string) {
  const { object } = await generateObject({
    model: analysisModel,
    schema: documentAnalysisSchema,
    prompt: `Extract only the key entities from this text. Focus on:
- Names of people and organizations
- Dates and amounts
- Important numbers or identifiers

Text:
${text}

Provide a quick analysis focusing primarily on entity extraction.`,
  });

  return object.entities;
}

/**
 * Classify a document (faster, classification only)
 */
export async function classifyDocument(text: string, filename: string) {
  const { object } = await generateObject({
    model: analysisModel,
    schema: documentAnalysisSchema,
    prompt: `Classify this document based on its content and filename.

Filename: ${filename}

Content:
${text.slice(0, 1000)}... (truncated)

Provide a classification with type and categories.`,
  });

  return object.classification;
}

/**
 * Calculate overall confidence score
 */
export function calculateOverallConfidence(analysis: DocumentAnalysis): number {
  const scores = [
    analysis.classification.confidence,
    analysis.sentiment.confidence,
    // Average entity confidence
    analysis.entities.length > 0
      ? analysis.entities.reduce((sum, e) => sum + e.confidence, 0) /
        analysis.entities.length
      : 0.5,
  ];

  // Weighted average
  const weights = [0.4, 0.3, 0.3]; // Classification is most important
  const weightedSum = scores.reduce(
    (sum, score, i) => sum + score * weights[i],
    0
  );

  return Math.min(weightedSum, 1.0);
}

/**
 * Determine if review is needed based on confidence threshold
 */
export function needsHumanReview(
  confidence: number,
  threshold: number = 0.8
): boolean {
  return confidence < threshold;
}

