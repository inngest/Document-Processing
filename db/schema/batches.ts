import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const batches = sqliteTable("batches", {
  id: text("id").primaryKey(),
  name: text("name"),
  totalDocuments: integer("total_documents").default(0),
  completedDocuments: integer("completed_documents").default(0),
  failedDocuments: integer("failed_documents").default(0),
  status: text("status").default("processing"),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

export type Batch = typeof batches.$inferSelect;
export type NewBatch = typeof batches.$inferInsert;

