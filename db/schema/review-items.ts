import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import { documents } from "./documents";

export const reviewItems = sqliteTable("review_items", {
  id: text("id").primaryKey(),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  itemType: text("item_type").notNull(),
  originalValue: text("original_value", { mode: "json" }),
  aiSuggestion: text("ai_suggestion", { mode: "json" }),
  confidenceScore: real("confidence_score"),
  humanDecision: text("human_decision"),
  humanCorrections: text("human_corrections", { mode: "json" }),
  reviewerId: text("reviewer_id"),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export type ReviewItem = typeof reviewItems.$inferSelect;
export type NewReviewItem = typeof reviewItems.$inferInsert;

