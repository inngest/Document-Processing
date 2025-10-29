import { z } from "zod";

/**
 * Zod schemas for AI SDK structured outputs
 * 
 * These ensure type-safe and validated responses from AI
 */

// Entity extraction schema
export const entitySchema = z.object({
  type: z.enum([
    "person",
    "organization",
    "location",
    "date",
    "amount",
    "email",
    "phone",
    "invoice_number",
    "contract_number",
    "other",
  ]),
  value: z.string(),
  confidence: z.number().min(0).max(1),
  context: z.string().optional(),
  // Enhanced feedback fields
  confidenceReason: z.string().optional().describe("Why this confidence score was assigned"),
  ambiguityNote: z.string().optional().describe("Explanation of any ambiguity or uncertainty"),
  suggestedCorrection: z.string().optional().describe("Suggestion for how human should correct this if wrong"),
});

// Document classification schema
export const classificationSchema = z.object({
  type: z.enum([
    "invoice",
    "contract",
    "receipt",
    "letter",
    "report",
    "form",
    "email",
    "other",
  ]),
  confidence: z.number().min(0).max(1),
  categories: z.array(z.string()),
  reasoning: z.string().optional(),
});

// Sentiment analysis schema
export const sentimentSchema = z.object({
  sentiment: z.enum(["positive", "negative", "neutral", "mixed"]),
  score: z.number().min(-1).max(1),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().optional(),
});

// Complete document analysis schema
export const documentAnalysisSchema = z.object({
  entities: z.array(entitySchema),
  classification: classificationSchema,
  sentiment: sentimentSchema,
  summary: z.string(),
  keyPoints: z.array(z.string()),
  overallConfidence: z.number().min(0).max(1),
});

// Review item schema for low confidence items
export const reviewItemSchema = z.object({
  id: z.string(),
  type: z.enum(["entity", "classification", "sentiment"]),
  originalValue: z.unknown(),
  aiSuggestion: z.unknown(),
  confidenceScore: z.number().min(0).max(1),
  reason: z.string(),
  // Enhanced feedback fields
  explanation: z.string().describe("Human-readable explanation of what was extracted and why it needs review"),
  whatToLookFor: z.string().describe("Guidance on what the human should verify or look for"),
  suggestedAction: z.string().describe("Suggested action: verify, correct format, clarify, or replace"),
  exampleCorrection: z.string().optional().describe("Example of what a correction might look like"),
});

// Types inferred from schemas
export type Entity = z.infer<typeof entitySchema>;
export type Classification = z.infer<typeof classificationSchema>;
export type Sentiment = z.infer<typeof sentimentSchema>;
export type DocumentAnalysis = z.infer<typeof documentAnalysisSchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;

