import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import { documents } from "./documents";

export const processingResults = sqliteTable("processing_results", {
  id: text("id").primaryKey(),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  extractedText: text("extracted_text"),
  aiAnalysis: text("ai_analysis", { mode: "json" }),
  confidenceScore: real("confidence_score"),
  finalResults: text("final_results", { mode: "json" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export type ProcessingResult = typeof processingResults.$inferSelect;
export type NewProcessingResult = typeof processingResults.$inferInsert;

