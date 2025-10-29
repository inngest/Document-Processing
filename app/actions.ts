"use server";

import { inngest } from "@/inngest";
import { helloChannel } from "@/inngest/functions/helloWorld";
import { getSubscriptionToken, Realtime } from "@inngest/realtime";
import { batchChannel, documentChannel, globalChannel } from "@/inngest/channels";


export type HelloToken = Realtime.Token<typeof helloChannel, ["logs"]>;

export async function fetchRealtimeSubscriptionToken(): Promise<HelloToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: helloChannel(),
    topics: ["logs"],
  });

  return token;
}

export async function pause(): Promise<void> {
  await inngest.send({
    name: "test/cancel.signal",
  });
}

export async function resume(): Promise<void> {
  await inngest.send({
    name: "test/hello.world",
  });
}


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

