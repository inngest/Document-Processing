import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { createDocumentId } from "@/db/utils";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Ensure upload directory exists
export async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

/**
 * Save an uploaded file to the filesystem
 * @param file File from the upload
 * @param originalName Original filename
 * @returns Object with file path and document ID
 */
export async function saveUploadedFile(
  file: File,
  originalName: string
): Promise<{ filePath: string; documentId: string }> {
  await ensureUploadDir();

  // Generate unique document ID
  const documentId = createDocumentId();

  // Get file extension
  const ext = path.extname(originalName);
  
  // Create safe filename: doc_uuid.ext
  const safeFilename = `${documentId}${ext}`;
  const filePath = path.join(UPLOAD_DIR, safeFilename);

  // Convert File to Buffer
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Write file to disk
  await writeFile(filePath, buffer);

  // Return relative path for database storage
  return {
    filePath: `/uploads/${safeFilename}`,
    documentId,
  };
}

/**
 * Get the full filesystem path for a stored file
 */
export function getFullFilePath(relativePath: string): string {
  // Remove leading slash if present
  const cleanPath = relativePath.startsWith("/") 
    ? relativePath.slice(1) 
    : relativePath;
  
  return path.join(process.cwd(), cleanPath);
}

/**
 * Validate file type
 */
export function validateFileType(mimeType: string): boolean {
  const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "text/plain",
  ];
  
  return allowedTypes.includes(mimeType);
}

/**
 * Validate file size (10MB limit)
 */
export function validateFileSize(size: number): boolean {
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  return size <= MAX_SIZE;
}

/**
 * Format bytes to human readable size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}

