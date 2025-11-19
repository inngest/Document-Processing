"use server";

import { inngest } from "@/inngest";
import { getSubscriptionToken } from "@inngest/realtime";
import {
  batchChannel,
  documentChannel,
  globalChannel,
} from "@/inngest/channels";

/**
 * Generate a subscription token for a specific document's real-time updates
 *
 * @param documentId - The document ID to subscribe to
 * @returns Subscription token for use with useInngestSubscription
 */
export async function getDocumentSubscriptionToken(documentId: string) {
  const token = await getSubscriptionToken(inngest, {
    channel: documentChannel(documentId),
    topics: ["status", "review", "error", "completed"],
  });
  return token;
}

/**
 * Generate a subscription token for document status updates only
 *
 * @param documentId - The document ID to subscribe to
 * @returns Subscription token for status updates
 */
export async function getDocumentStatusToken(documentId: string) {
  return await getSubscriptionToken(inngest, {
    channel: documentChannel(documentId),
    topics: ["status"],
  });
}

/**
 * Generate a subscription token for batch processing updates
 *
 * @param batchId - The batch ID to subscribe to
 * @returns Subscription token for batch updates
 */
export async function getBatchSubscriptionToken(batchId: string) {
  return await getSubscriptionToken(inngest, {
    channel: batchChannel(batchId),
    topics: ["progress", "summary"],
  });
}

/**
 * Generate a subscription token for global notifications
 *
 * @returns Subscription token for global updates
 */
export async function getGlobalSubscriptionToken() {
  return await getSubscriptionToken(inngest, {
    channel: globalChannel(),
    topics: ["notifications", "batch-updates"],
  });
}
