import { z } from "zod";

// Document Status Types
export type DocumentStatus =
  | "uploaded"
  | "processing"
  | "extracting-text"
  | "analyzing"
  | "review_required"
  | "completed"
  | "failed";

// Review Item Types
export type ReviewItemType = "entity" | "classification" | "sentiment";

export type HumanDecision = "approved" | "rejected" | "corrected";

// Batch Status Types
export type BatchStatus = "processing" | "completed" | "failed" | "paused";

// AI Analysis Types
export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  position?: {
    start: number;
    end: number;
  };
}

export interface DocumentClassification {
  type: string;
  confidence: number;
  categories: string[];
}

export interface SentimentAnalysis {
  sentiment: "positive" | "negative" | "neutral" | "mixed";
  score: number;
  confidence: number;
}

export interface AIAnalysis {
  entities: ExtractedEntity[];
  classification: DocumentClassification;
  sentiment: SentimentAnalysis;
  confidence: number;
  lowConfidenceItems: Array<{
    id: string;
    type: ReviewItemType;
    originalValue: unknown;
    aiSuggestion: unknown;
    confidenceScore: number;
  }>;
}

// Processing Status for Real-time Updates
export interface ProcessingStatus {
  status: DocumentStatus;
  progress: number;
  timestamp: string;
  message?: string;
}

// Zod Schemas for Validation
export const uploadDocumentSchema = z.object({
  filename: z.string().min(1),
  fileSize: z.number().max(10 * 1024 * 1024, "File size must be less than 10MB"),
  mimeType: z.enum([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "text/plain",
  ]),
});

export const reviewDecisionSchema = z.object({
  itemId: z.string(),
  action: z.enum(["approve", "reject", "correct"]),
  corrections: z.any().optional(),
  reason: z.string().optional(),
});

export const contactSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).optional(),
  role: z.string().optional(),
  notificationPreferences: z.record(z.boolean()).optional(),
});

