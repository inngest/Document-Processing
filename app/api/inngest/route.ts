import { inngest } from "@/inngest";
import { helloWorld, processDocument } from "@/inngest/functions";
import { serve } from "inngest/next";

// Create an API that serves our Inngest functions
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    helloWorld,
    processDocument,
  ],
});
