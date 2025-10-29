import { openai } from "@ai-sdk/openai";

/**
 * AI SDK Configuration
 * 
 * Configure AI models for different tasks
 */

// Main model for document analysis
export const analysisModel = openai("gpt-4o-mini");

// Fast model for simple tasks
export const fastModel = openai("gpt-4o-mini");

// Vision model for image/PDF analysis
export const visionModel = openai("gpt-4o");

/**
 * Model selection helper
 */
export function getModelForTask(task: "analysis" | "extraction" | "vision") {
  switch (task) {
    case "analysis":
      return analysisModel;
    case "extraction":
      return fastModel;
    case "vision":
      return visionModel;
    default:
      return analysisModel;
  }
}

