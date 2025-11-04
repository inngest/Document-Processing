import { inngest } from "../index";
import { documentChannel } from "../channels";
import { db } from "@/db";
import {
  documents,
  processingResults,
  reviewItems as reviewItemsTable,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  extractTextFromDocument,
  analyzeDocument,
  mergeReviewDecisions,
  getReviewSummary,
} from "@/lib/ai";
import { createProcessingResultId } from "@/db/utils";

/**
 * Document processing workflow with real AI-powered analysis
 *
 * Flow:
 * 1. Extract text from document (OCR for images, parsing for PDFs)
 * 2. Analyze with AI SDK (entities, classification, sentiment)
 * 3. Check confidence scores
 * 4. Request human review if needed
 * 5. Store results in database
 */
export const processDocument = inngest.createFunction(
  {
    id: "process-document",
    name: "Process Document with AI Analysis",
  },
  { event: "document.uploaded" },
  // @ts-expect-error - publish is added by realtimeMiddleware
  async ({ event, step, publish }) => {
    const {
      documentId,
      filename,
      mimeType,
      filePath,
      documentType,
      customInstructions,
    } = event.data;

    // Step 1: Send initial status update
    await step.run("publish-upload-complete", async () => {
      await publish(
        documentChannel(documentId).status({
          status: "uploaded",
          progress: 0,
          timestamp: new Date().toISOString(),
          message: `Document "${filename}" uploaded successfully`,
        })
      );
    });

    // Step 2: Update document status in database
    await step.run("update-status-processing", async () => {
      await db
        .update(documents)
        .set({ status: "processing" })
        .where(eq(documents.id, documentId));
    });

    // Sleep to show uploaded status
    await step.sleep("show-upload-status", "1s");

    // Step 3: Publish extracting status
    await step.run("publish-extracting-status", async () => {
      await publish(
        documentChannel(documentId).status({
          status: "extracting-text",
          progress: 25,
          timestamp: new Date().toISOString(),
          message: "Extracting text from document...",
        })
      );
    });

    // Sleep to show extracting status
    await step.sleep("show-extracting-status", "2s");

    // Step 4: Extract text from document
    const extractedText = await step.run("extract-text", async () => {
      const { text } = await extractTextFromDocument(filePath, mimeType);
      return text;
    });

    // Step 5: Publish analyzing status
    await step.run("publish-analyzing-status", async () => {
      await publish(
        documentChannel(documentId).status({
          status: "analyzing",
          progress: 50,
          timestamp: new Date().toISOString(),
          message: "Running AI-powered analysis...",
        })
      );
    });

    // Sleep to show analyzing status
    await step.sleep("show-analyzing-status", "3s");

    // Step 6: AI Analysis with AI SDK
    const analysisResult = await step.run("ai-analysis", async () => {
      try {
        const result = await analyzeDocument(
          extractedText,
          filename,
          documentType,
          customInstructions
        );
        return result;
      } catch (firstError) {
        console.error("AI analysis error (first attempt):", firstError);

        // Publish error status
        publish(
          documentChannel(documentId).error({
            error:
              firstError instanceof Error
                ? firstError.message
                : "AI analysis failed - Retrying...",
            timestamp: new Date().toISOString(),
            recoverable: true,
          })
        );

        // Retry with simpler prompt (no custom instructions)
        console.log("Retrying AI analysis with simpler prompt...");
        try {
          const result = await analyzeDocument(
            extractedText,
            filename,
            "general", // Use general template
            undefined // No custom instructions
          );
          return result;
        } catch (secondError) {
          console.error("AI analysis error (second attempt):", secondError);

          // If both attempts fail, return a minimal fallback result
          console.warn("All AI analysis attempts failed, using fallback...");

          publish(
            documentChannel(documentId).error({
              error: "AI analysis failed, using basic fallback",
              timestamp: new Date().toISOString(),
              recoverable: false,
            })
          );

          // Return minimal analysis that will pass validation
          return {
            analysis: {
              entities: [],
              classification: {
                type: "other" as const,
                confidence: 0.1,
                categories: [],
                reasoning: "AI analysis failed, requires manual classification",
              },
              sentiment: {
                sentiment: "neutral" as const,
                score: 0,
                confidence: 0.1,
                reasoning: "AI analysis failed",
              },
              summary:
                "Document uploaded successfully but AI analysis encountered errors. Manual review required.",
              keyPoints: ["AI analysis failed", "Manual review required"],
              overallConfidence: 0.1,
            },
            needsReview: true,
            reviewItems: [
              {
                id: `${documentId}-manual-review-required`,
                type: "classification" as const,
                originalValue: null,
                aiSuggestion: {
                  type: "other" as const,
                  confidence: 0.1,
                  categories: [],
                  reasoning: "AI analysis failed",
                },
                confidenceScore: 0.1,
                reason: "AI analysis failed - manual classification required",
                explanation:
                  "The AI analysis encountered technical errors and could not process this document automatically. Please manually review and classify this document.",
                whatToLookFor:
                  "Review the entire document and determine its type, purpose, and key information.",
                suggestedAction:
                  "Manually classify and extract information from this document",
                exampleCorrection:
                  "Provide document type (invoice, contract, etc.) and key details",
              },
            ],
          };
        }
      }
    });

    // Step 7: Store processing results
    await step.run("store-processing-results", async () => {
      await db.insert(processingResults).values({
        id: createProcessingResultId(),
        documentId,
        extractedText,
        aiAnalysis: analysisResult.analysis,
        confidenceScore: analysisResult.analysis.overallConfidence,
        finalResults: null,
      });
    });

    // Step 8: Check if human review is needed
    if (analysisResult.needsReview && analysisResult.reviewItems.length > 0) {
      // Store review items in database
      await step.run("store-review-items", async () => {
        const items = analysisResult.reviewItems.map((item) => ({
          id: item.id,
          documentId,
          itemType: item.type,
          originalValue: item.originalValue,
          aiSuggestion: item.aiSuggestion,
          confidenceScore: item.confidenceScore,
          humanDecision: null,
          humanCorrections: null,
          reviewerId: null,
          reviewedAt: null,
        }));

        await db.insert(reviewItemsTable).values(items);
      });

      // Update document status
      await step.run("update-status-review-required", async () => {
        await db
          .update(documents)
          .set({ status: "review_required" })
          .where(eq(documents.id, documentId));
      });

      // Publish review required notifications
      await step.run("publish-review-required", async () => {
        await publish(
          documentChannel(documentId).review({
            reviewItems: analysisResult.reviewItems.map((item) => ({
              id: item.id,
              type: item.type,
              confidenceScore: item.confidenceScore,
            })),
            message: `${analysisResult.reviewItems.length} item(s) need human review`,
            requiresAction: true,
          })
        );

        await publish(
          documentChannel(documentId).status({
            status: "review_required",
            progress: 75,
            timestamp: new Date().toISOString(),
            message: "Waiting for human review...",
          })
        );
      });

      // Wait for human review
      await step.waitForEvent("review-completed", {
        event: "review.completed",
        match: "data.documentId",
        timeout: "24h",
      });

      // Publish review completed status
      await step.run("publish-review-completed", async () => {
        await publish(
          documentChannel(documentId).status({
            status: "processing",
            progress: 90,
            timestamp: new Date().toISOString(),
            message: "Review completed, finalizing...",
          })
        );
      });

      // Sleep to show review completion
      await step.sleep("show-review-completed", "2s");

      // Fetch all review items with decisions
      const reviewedItems = await step.run("fetch-reviewed-items", async () => {
        return await db
          .select()
          .from(reviewItemsTable)
          .where(eq(reviewItemsTable.documentId, documentId));
      });

      // Merge human review decisions with AI analysis
      const mergedAnalysis = await step.run(
        "merge-review-decisions",
        async () => {
          const merged = mergeReviewDecisions(
            analysisResult.analysis,
            reviewedItems
          );

          // Get review summary for reporting
          const summary = getReviewSummary(reviewedItems);

          return {
            ...merged,
            reviewMetadata: {
              reviewCompleted: true,
              reviewedAt: new Date().toISOString(),
              totalReviewItems: summary.total,
              approved: summary.approved,
              rejected: summary.rejected,
              corrected: summary.corrected,
              confidenceImprovement: summary.avgConfidenceImprovement,
            },
          };
        }
      );

      // Update final results with merged analysis
      await step.run("update-with-review", async () => {
        await db
          .update(processingResults)
          .set({
            finalResults: mergedAnalysis,
          })
          .where(eq(processingResults.documentId, documentId));
      });
    }

    // Sleep before finalizing
    await step.sleep("before-finalize", "1s");

    // Step 9: Complete processing
    await step.run("update-status-completed", async () => {
      await db
        .update(documents)
        .set({ status: "completed" })
        .where(eq(documents.id, documentId));

      // For documents that didn't need review, store the analysis as final
      // (For reviewed documents, finalResults was already updated with merged data)
      const needsUpdate =
        !analysisResult.needsReview || analysisResult.reviewItems.length === 0;

      if (needsUpdate) {
        await db
          .update(processingResults)
          .set({
            finalResults: {
              ...analysisResult.analysis,
              completedAt: new Date().toISOString(),
              reviewMetadata: {
                reviewCompleted: false,
                noReviewNeeded: true,
              },
            },
          })
          .where(eq(processingResults.documentId, documentId));
      } else {
        // Just add completion timestamp to already-merged results
        // Publish completion status
        await step.run("publish-almost-completed", async () => {
          await publish(
            documentChannel(documentId).status({
              status: "almost_completed",
              progress: 75,
              timestamp: new Date().toISOString(),
              message: "Processing completed successfully!",
            })
          );
        });

        const currentResults = await db
          .select()
          .from(processingResults)
          .where(eq(processingResults.documentId, documentId))
          .limit(1);

        if (currentResults[0]?.finalResults) {
          await db
            .update(processingResults)
            .set({
              finalResults: {
                ...currentResults[0].finalResults,
                completedAt: new Date().toISOString(),
              },
            })
            .where(eq(processingResults.documentId, documentId));
        }
      }
    });

    // Publish completion status
    await step.run("publish-completed", async () => {
      await publish(
        documentChannel(documentId).completed({
          documentId,
          status: "completed",
          confidence: analysisResult.analysis.overallConfidence,
          timestamp: new Date().toISOString(),
        })
      );
    });

    await step.run("publish-status-completed", async () => {
      await publish(
        documentChannel(documentId).status({
          status: "completed",
          progress: 100,
          timestamp: new Date().toISOString(),
          message: "Processing completed successfully!",
        })
      );
    });
  }
);
