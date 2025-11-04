import { inngest } from "@/inngest";
import { processDocument } from "@/inngest/functions";
import { serve } from "inngest/next";

// Create an API that serves our Inngest functions
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processDocument],
});
