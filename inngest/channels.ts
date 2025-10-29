import { channel, topic } from "@inngest/realtime";

/**
 * Document-specific channel for individual document processing updates
 * 
 * Usage:
 *   const ch = documentChannel("doc_123");
 *   await publish(ch.status({ status: "processing", progress: 50 }));
 */
export const documentChannel = channel((documentId: string) => `user:${documentId}`)
    .addTopic(
      topic("status").type<{
        status: string;
        progress: number;
        timestamp: string;
        message?: string;
      }>()
    )
    .addTopic(
      topic("review").type<{
        reviewItems: Array<{
          id: string;
          type: string;
          confidenceScore: number;
        }>;
        message: string;
        requiresAction: boolean;
      }>()
    )
    .addTopic(
      topic("error").type<{
        error: string;
        recoverable: boolean;
        timestamp: string;
      }>()
    )
    .addTopic(
      topic("completed").type<{
        documentId: string;
        status: string;
        confidence: number;
        timestamp: string;
      }>()
    );

/**
 * Batch-specific channel for batch processing updates
 * 
 * Usage:
 *   const ch = batchChannel("batch_123");
 *   await publish(ch.progress({ completed: 5, total: 10 }));
 */
export const batchChannel = channel((batchId: string) => `batch-${batchId}`)
    .addTopic(
      topic("progress").type<{
        completed: number;
        total: number;
        failed: number;
        currentDocument?: string;
      }>()
    )
    .addTopic(
      topic("summary").type<{
        totalProcessed: number;
        successful: number;
        failed: number;
        reviewRequired: number;
        completedAt: string;
      }>()
    );

/**
 * Global channel for system-wide notifications
 * 
 * Usage:
 *   const ch = globalChannel();
 *   await publish(ch.notifications({ message: "System update", type: "info" }));
 */
export const globalChannel = channel("global")
      .addTopic(
      topic("notifications").type<{
        message: string;
        type: "info" | "warning" | "error" | "success";
        timestamp: string;
      }>()
    )
    .addTopic(
      topic("batch-updates").type<{
        batchId: string;
        completed: number;
        total: number;
        status: string;
      }>()
    );

/**
 * Type helpers for inferring channel and topic types
 */
export type DocumentChannel = ReturnType<typeof documentChannel>;
export type BatchChannel = ReturnType<typeof batchChannel>;
export type GlobalChannel = ReturnType<typeof globalChannel>;

