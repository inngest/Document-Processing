"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Edit3, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

interface ReviewItemCardProps {
  item: {
    id: string;
    itemType: string;
    originalValue: unknown;
    aiSuggestion: unknown;
    confidenceScore: number;
    reason?: string;
    explanation?: string;
    whatToLookFor?: string;
    suggestedAction?: string;
    exampleCorrection?: string;
  };
  onDecision: (itemId: string, decision: "approved" | "rejected" | "corrected", corrections?: unknown) => Promise<void>;
  disabled?: boolean;
}

export function ReviewItemCard({ item, onDecision, disabled = false }: ReviewItemCardProps) {
  const [decision, setDecision] = useState<string | null>(null);
  const [corrections, setCorrections] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDecision = async (dec: "approved" | "rejected" | "corrected") => {
    setIsSubmitting(true);
    try {
      let correctionData = undefined;
      
      if (dec === "corrected" && corrections) {
        // Try to parse as JSON first
        try {
          correctionData = JSON.parse(corrections);
        } catch {
          // If not valid JSON, treat as simple text correction
          // Create correction object based on AI suggestion structure
          const aiSuggestion = item.aiSuggestion as any;
          correctionData = {
            ...aiSuggestion,
            value: corrections, // User's text becomes the corrected value
            confidence: 1.0,
            humanCorrected: true,
          };
        }
      }
      
      await onDecision(item.id, dec, correctionData);
      setDecision(dec);
    } catch (error) {
      console.error("Error submitting decision:", error);
      alert(`Failed to submit review: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format AI suggestion for display
  const formatAISuggestion = (suggestion: unknown): string => {
    if (!suggestion) return "No suggestion";
    
    const s = suggestion as any;
    
    if (typeof s === "string") return s;
    
    // Format entity-like objects
    if (s.value !== undefined) {
      const parts = [`Value: "${s.value}"`];
      if (s.type) parts.push(`Type: ${s.type}`);
      if (s.confidence !== undefined) parts.push(`Confidence: ${(s.confidence * 100).toFixed(0)}%`);
      if (s.context) parts.push(`Context: ${s.context}`);
      return parts.join("\n");
    }
    
    // Format classification objects
    if (s.type && s.categories) {
      const parts = [`Type: ${s.type}`];
      if (s.categories?.length) parts.push(`Categories: ${s.categories.join(", ")}`);
      if (s.confidence !== undefined) parts.push(`Confidence: ${(s.confidence * 100).toFixed(0)}%`);
      if (s.reasoning) parts.push(`Reasoning: ${s.reasoning}`);
      return parts.join("\n");
    }
    
    // Format sentiment objects
    if (s.sentiment || s.score !== undefined) {
      const parts = [`Sentiment: ${s.sentiment || "mixed"}`];
      if (s.score !== undefined) parts.push(`Score: ${s.score}`);
      if (s.confidence !== undefined) parts.push(`Confidence: ${(s.confidence * 100).toFixed(0)}%`);
      if (s.reasoning) parts.push(`Reasoning: ${s.reasoning}`);
      return parts.join("\n");
    }
    
    // Fallback: stringify nicely
    return JSON.stringify(s, null, 2);
  };

  if (decision) {
    return (
      <Card className="p-4 bg-secondary/50">
        <div className="flex items-center gap-2">
          {decision === "approved" && (
            <>
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-medium">Approved</span>
            </>
          )}
          {decision === "rejected" && (
            <>
              <XCircle className="h-5 w-5 text-red-600" />
              <span className="font-medium">Rejected</span>
            </>
          )}
          {decision === "corrected" && (
            <>
              <Edit3 className="h-5 w-5 text-blue-600" />
              <span className="font-medium">Corrected</span>
            </>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-3 border-l-4 border-l-yellow-500">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-sm capitalize">
              {item.itemType.replace("_", " ")}
            </h3>
            <Badge variant="outline" className="flex items-center gap-1 text-xs">
              <AlertCircle className="h-3 w-3" />
              {(item.confidenceScore * 100).toFixed(0)}%
            </Badge>
          </div>
          <p className="text-sm font-mono truncate text-muted-foreground">
            {formatAISuggestion(item.aiSuggestion)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-shrink-0"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="h-4 w-4 mr-1" />
              Hide
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4 mr-1" />
              Details
            </>
          )}
        </Button>
      </div>

      {/* Expandable Details */}
      {isExpanded && (
        <div className="space-y-3 pt-2 border-t">
          {/* Explanation Section */}
          {item.explanation && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-900">
              <p className="text-xs font-medium mb-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 text-blue-600" />
                What AI Found:
              </p>
              <p className="text-xs">{item.explanation}</p>
            </div>
          )}

          {/* What to Look For */}
          {item.whatToLookFor && (
            <div className="p-3 bg-purple-50 dark:bg-purple-950 rounded-md border border-purple-200 dark:border-purple-900">
              <p className="text-xs font-medium mb-1">📋 What to Review:</p>
              <p className="text-xs">{item.whatToLookFor}</p>
            </div>
          )}

          {/* Suggested Action */}
          {item.suggestedAction && (
            <div className="p-3 bg-green-50 dark:bg-green-950 rounded-md border border-green-200 dark:border-green-900">
              <p className="text-xs font-medium mb-1">💡 Suggested Action:</p>
              <p className="text-xs">{item.suggestedAction}</p>
              {item.exampleCorrection && (
                <p className="text-xs text-muted-foreground mt-1 italic">
                  Example: {item.exampleCorrection}
                </p>
              )}
            </div>
          )}

          {/* AI Suggestion Display */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-md border">
            <p className="text-xs font-medium mb-1">AI Suggestion:</p>
            <pre className="text-xs whitespace-pre-wrap font-sans">
              {formatAISuggestion(item.aiSuggestion)}
            </pre>
          </div>

          {/* Raw JSON (Expandable for debugging) */}
          <details className="space-y-1">
            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
              View Raw JSON
            </summary>
            <div className="p-2 bg-secondary rounded-md mt-1">
              <pre className="text-xs whitespace-pre-wrap">
                {JSON.stringify(item.aiSuggestion, null, 2)}
              </pre>
            </div>
          </details>
        </div>
      )}

      {/* Correction Input - Always Visible */}
      <div className="space-y-2">
        <Textarea
          value={corrections}
          onChange={(e) => setCorrections(e.target.value)}
          placeholder={item.exampleCorrection || 'Enter correction or leave blank to approve/reject'}
          className="text-sm"
          rows={2}
          disabled={disabled}
        />
      </div>

      {/* Action Buttons - Always Visible */}
      <div className="flex gap-2">
        <Button
          onClick={() => handleDecision("approved")}
          disabled={isSubmitting || disabled}
          size="sm"
          variant="default"
          className="flex-1"
        >
          <CheckCircle className="h-4 w-4 mr-1" />
          Approve
        </Button>
        
        <Button
          onClick={() => handleDecision("corrected")}
          disabled={isSubmitting || disabled || !corrections.trim()}
          size="sm"
          variant="outline"
          className="flex-1"
        >
          <Edit3 className="h-4 w-4 mr-1" />
          {corrections.trim() ? "Correct" : "Correct"}
        </Button>
        
        <Button
          onClick={() => handleDecision("rejected")}
          disabled={isSubmitting || disabled}
          size="sm"
          variant="destructive"
          className="flex-1"
        >
          <XCircle className="h-4 w-4 mr-1" />
          Reject
        </Button>
      </div>
    </Card>
  );
}


