import { randomUUID } from "crypto";

/**
 * Generate a unique ID for database records
 */
export function generateId(): string {
  return randomUUID();
}

/**
 * Create a document ID with prefix
 */
export function createDocumentId(): string {
  return `doc_${generateId()}`;
}

/**
 * Create a batch ID with prefix
 */
export function createBatchId(): string {
  return `batch_${generateId()}`;
}

/**
 * Create a review item ID with prefix
 */
export function createReviewItemId(): string {
  return `review_${generateId()}`;
}

/**
 * Create a processing result ID with prefix
 */
export function createProcessingResultId(): string {
  return `result_${generateId()}`;
}

/**
 * Create a contact ID with prefix
 */
export function createContactId(): string {
  return `contact_${generateId()}`;
}

/**
 * Create an audit log ID with prefix
 */
export function createAuditLogId(): string {
  return `audit_${generateId()}`;
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * Check if a confidence score is below the threshold
 */
export function needsHumanReview(confidence: number, threshold = 0.8): boolean {
  return confidence < threshold;
}

