import { NextResponse } from "next/server";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Get document statistics for dashboard
 */
export async function GET() {
  try {
    // Get all documents
    const allDocs = await db.select().from(documents);

    // Calculate stats
    const stats = {
      total: allDocs.length,
      completed: allDocs.filter((d) => d.status === "completed").length,
      processing: allDocs.filter(
        (d) => d.status === "processing" || d.status === "uploaded" || d.status === "analyzing"
      ).length,
      reviewRequired: allDocs.filter((d) => d.status === "review_required").length,
      failed: allDocs.filter((d) => d.status === "failed").length,
    };

    // Get recent documents (last 10)
    const recentDocuments = allDocs
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 10)
      .map((doc) => ({
        id: doc.id,
        filename: doc.filename,
        status: doc.status,
        createdAt: doc.createdAt,
      }));

    return NextResponse.json({
      stats,
      recentDocuments,
    });
  } catch (error) {
    console.error("Error fetching document stats:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch document statistics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

