import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviewItems, documents } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { inngest } from "@/inngest";
import { z } from "zod";

// Validation schema
const submitReviewSchema = z.object({
  reviewItemId: z.string(),
  decision: z.enum(["approved", "rejected", "corrected"]),
  corrections: z.any().optional(),
  reviewerId: z.string().optional(),
});

/**
 * Submit a review decision for a single item
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = submitReviewSchema.parse(body);

    const { reviewItemId, decision, corrections, reviewerId } = validated;

    // First get the review item to find the documentId
    const [reviewItem] = await db
      .select()
      .from(reviewItems)
      .where(eq(reviewItems.id, reviewItemId))
      .limit(1);

    if (!reviewItem) {
      return NextResponse.json(
        { error: "Review item not found" },
        { status: 404 }
      );
    }

    const documentId = reviewItem.documentId;

    // Update the review item
    await db
      .update(reviewItems)
      .set({
        humanDecision: decision,
        humanCorrections: corrections || null,
        reviewerId: reviewerId || "anonymous",
        reviewedAt: new Date(),
      })
      .where(eq(reviewItems.id, reviewItemId));

    // Check if all review items for this document are complete
    const pendingItems = await db
      .select()
      .from(reviewItems)
      .where(
        and(
          eq(reviewItems.documentId, documentId),
          isNull(reviewItems.humanDecision)
        )
      );

    const allComplete = pendingItems.length === 0;

    if (allComplete) {
      // Get all completed review items
      const completedItems = await db
        .select()
        .from(reviewItems)
        .where(eq(reviewItems.documentId, documentId));

      // Update document status
      await db
        .update(documents)
        .set({ status: "processing" })
        .where(eq(documents.id, documentId));

      // Send event to Inngest to resume workflow
      await inngest.send({
        name: "review.completed",
        data: {
          documentId,
          reviewItems: completedItems,
          completedAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({
        success: true,
        message: "Review completed! Workflow resumed.",
        allComplete: true,
        documentId,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Review item updated",
      allComplete: false,
      remainingItems: pendingItems.length,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error submitting review:", error);
    return NextResponse.json(
      {
        error: "Failed to submit review",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

