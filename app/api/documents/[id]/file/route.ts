import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getFullFilePath } from "@/lib/file-storage";

/**
 * Serve a document file by ID
 * This provides secure access to uploaded files
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get document from database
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

    // Get full file path
    const fullPath = getFullFilePath(document.filePath);

    // Read file from disk
    const fileBuffer = await readFile(fullPath);

    // Return file with appropriate headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": document.mimeType,
        "Content-Disposition": `inline; filename="${document.filename}"`,
        "Content-Length": document.fileSize.toString(),
      },
    });

  } catch (error) {
    console.error("File retrieval error:", error);
    return NextResponse.json(
      { 
        error: "Failed to retrieve file",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

