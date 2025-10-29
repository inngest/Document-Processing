import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { 
  saveUploadedFile, 
  validateFileType, 
  validateFileSize,
  formatBytes 
} from "@/lib/file-storage";
import { inngest } from "@/inngest";

export async function POST(request: NextRequest) {
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const batchId = formData.get("batchId") as string | null;
    const documentType = formData.get("documentType") as string | null;
    const customInstructions = formData.get("customInstructions") as string | null;

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!validateFileType(file.type)) {
      return NextResponse.json(
        { 
          error: "Invalid file type. Allowed types: PDF, PNG, JPG, TXT",
          allowedTypes: ["application/pdf", "image/png", "image/jpeg", "text/plain"]
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (!validateFileSize(file.size)) {
      return NextResponse.json(
        { 
          error: `File too large. Maximum size is 10MB. Your file: ${formatBytes(file.size)}`,
          maxSize: "10MB",
          yourSize: formatBytes(file.size)
        },
        { status: 400 }
      );
    }

    // Save file to filesystem
    const { filePath, documentId } = await saveUploadedFile(file, file.name);

    // Store document metadata in database
    await db.insert(documents).values({
      id: documentId,
      filename: file.name,
      filePath: filePath,
      fileSize: file.size,
      mimeType: file.type,
      status: "uploaded",
      batchId: batchId || null,
    });

    // Trigger Inngest workflow for processing
    await inngest.send({
      name: "document.uploaded",
      data: {
        documentId,
        filename: file.name,
        mimeType: file.type,
        fileSize: file.size,
        filePath,
        documentType: documentType || "general",
        customInstructions: customInstructions || undefined,
      },
    });

    // Return success response
    return NextResponse.json({
      success: true,
      document: {
        id: documentId,
        filename: file.name,
        size: formatBytes(file.size),
        type: file.type,
        status: "uploaded",
      },
    }, { status: 201 });

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { 
        error: "Failed to upload file",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

// Configuration for Next.js to handle file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

