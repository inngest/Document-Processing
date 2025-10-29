import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviewItems, documents } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";

/**
 * Get review items for a document
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get document to verify it exists and needs review
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // Get pending review items (not yet reviewed)
    const items = await db
      .select()
      .from(reviewItems)
      .where(
        and(
          eq(reviewItems.documentId, id),
          isNull(reviewItems.humanDecision)
        )
      );

    return NextResponse.json({
      document,
      reviewItems: items,
      totalPending: items.length,
    });
  } catch (error) {
    console.error("Error fetching review items:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch review items",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

