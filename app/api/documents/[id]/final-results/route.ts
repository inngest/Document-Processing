import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { documents, processingResults } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Get the final processed results for a document
 * This is the "end result" - what you'd use in other systems
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;

    // Get document info
    const doc = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    if (!doc || doc.length === 0) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // Get processing results
    const results = await db
      .select()
      .from(processingResults)
      .where(eq(processingResults.documentId, id))
      .limit(1);

    if (!results || results.length === 0) {
      return NextResponse.json(
        { error: "Document has not been processed yet" },
        { status: 404 }
      );
    }

    const result = results[0];
    const finalResults = result.finalResults as any;

    // Extract structured data that would be used by other systems
    const structuredData = {
      // Document metadata
      documentId: doc[0].id,
      filename: doc[0].filename,
      status: doc[0].status,
      processedAt: doc[0].updatedAt,

      // Extracted and human-verified data
      entities: {
        people:
          finalResults?.entities?.filter((e: any) => e.type === "person") || [],
        organizations:
          finalResults?.entities?.filter(
            (e: any) => e.type === "organization"
          ) || [],
        dates:
          finalResults?.entities?.filter((e: any) => e.type === "date") || [],
        amounts:
          finalResults?.entities?.filter((e: any) => e.type === "amount") || [],
        emails:
          finalResults?.entities?.filter((e: any) => e.type === "email") || [],
        phones:
          finalResults?.entities?.filter((e: any) => e.type === "phone") || [],
        invoiceNumbers:
          finalResults?.entities?.filter(
            (e: any) => e.type === "invoice_number"
          ) || [],
        contractNumbers:
          finalResults?.entities?.filter(
            (e: any) => e.type === "contract_number"
          ) || [],
      },

      // Document classification
      classification: {
        type: finalResults?.classification?.type || "unknown",
        categories: finalResults?.classification?.categories || [],
        confidence: finalResults?.classification?.confidence || 0,
      },

      // Sentiment/tone
      sentiment: {
        sentiment: finalResults?.sentiment?.sentiment || "neutral",
        score: finalResults?.sentiment?.score || 0,
      },

      // Summary
      summary: finalResults?.summary || "No summary available",
      keyPoints: finalResults?.keyPoints || [],

      // Quality metrics
      confidence: finalResults?.overallConfidence || 0,
      humanReviewed: finalResults?.reviewMetadata?.reviewCompleted || false,
      reviewStats: finalResults?.reviewMetadata || null,
    };

    return NextResponse.json({
      success: true,
      data: structuredData,
      // Raw results also available if needed
      rawResults: finalResults,
    });
  } catch (error) {
    console.error("Error fetching final results:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch final results",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
