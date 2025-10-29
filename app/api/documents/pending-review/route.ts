import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents, reviewItems } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Get all documents that need human review
 */
export async function GET() {
  try {
    // Get documents with status "review_required"
    const docsNeedingReview = await db
      .select({
        id: documents.id,
        filename: documents.filename,
        mimeType: documents.mimeType,
        fileSize: documents.fileSize,
        status: documents.status,
        createdAt: documents.createdAt,
        pendingReviewCount: sql<number>`
          (SELECT COUNT(*) 
           FROM ${reviewItems} 
           WHERE ${reviewItems.documentId} = ${documents.id} 
           AND ${reviewItems.humanDecision} IS NULL)
        `,
      })
      .from(documents)
      .where(eq(documents.status, "review_required"));

    return NextResponse.json({
      documents: docsNeedingReview,
      total: docsNeedingReview.length,
    });
  } catch (error) {
    console.error("Error fetching pending reviews:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch pending reviews",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

