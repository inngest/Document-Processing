"use client";

import { useInngestSubscription } from "@inngest/realtime/hooks";
import { getDocumentStatusToken, getDocumentSubscriptionToken } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useRef } from "react";

interface DocumentStatusRealtimeProps {
  documentId: string;
  showToasts?: boolean;
}

export function DocumentStatusRealtime({ documentId, showToasts = true }: DocumentStatusRealtimeProps) {
  const { data, latestData, error, state } = useInngestSubscription({
    refreshToken: () => getDocumentSubscriptionToken(documentId),
  });

  

  console.log("data", data);
  console.log("latestData", latestData);
  console.log("state", state);

  const hasShownToasts = useRef<Set<string>>(new Set());

  // Show toast notifications for key events
  useEffect(() => {
    if (!showToasts || !latestData) return;

    const eventKey = `${latestData.topic}-${JSON.stringify(latestData.data)}`;
    if (hasShownToasts.current.has(eventKey)) return;

    hasShownToasts.current.add(eventKey);

    if (latestData.topic === "status") {
      const statusData = latestData.data as any;
      
      if (statusData.status === "analyzing") {
        toast.info("AI Analysis Started", {
          description: "Extracting entities and analyzing document",
        });
      } else if (statusData.status === "review_required") {
        toast.warning("Review Required", {
          description: "Some items need your attention",
          action: {
            label: "Review",
            onClick: () => window.location.href = `/review/${documentId}`,
          },
        });
      }
    }

    if (latestData.topic === "completed") {
      const completedData = latestData.data as any;
      toast.success("Processing Complete!", {
        description: `Confidence: ${(completedData.confidence * 100).toFixed(0)}%`,
      });
    }

    if (latestData.topic === "error") {
      const errorData = latestData.data as any;
      if (errorData.recoverable) {
        toast.warning("Processing Issue (Retrying)", {
          description: errorData.error || "Retrying with simpler analysis...",
          duration: 5000,
        });
      } else {
        toast.error("Processing Failed", {
          description: errorData.error || "An error occurred during processing",
        });
      }
    }

    if (latestData.topic === "review") {
      const reviewData = latestData.data as any;
      if (reviewData.requiresAction) {
        toast.warning("Human Review Needed", {
          description: reviewData.message,
          action: {
            label: "Review Now",
            onClick: () => window.location.href = `/review/${documentId}`,
          },
          duration: 10000, // Show longer for important actions
        });
      }
    }
  }, [latestData, showToasts, documentId]);

  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-600">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">Error: {error.message}</span>
      </div>
    );
  }

  if (state === "connecting") {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Connecting to real-time updates...</span>
      </div>
    );
  }

//   if (state === "disconnected") {
//     return (
//       <div className="flex items-center gap-2 text-muted-foreground">
//         <AlertCircle className="h-4 w-4" />
//         <span className="text-sm">Disconnected</span>
//       </div>
//     );
//   }

  // Get the latest status update
  const statusUpdate = latestData?.topic === "status" ? latestData.data : null;
  const completedUpdate = latestData?.topic === "completed" ? latestData.data : null;
  const reviewUpdate = latestData?.topic === "review" ? latestData.data : null;
  const errorUpdate = latestData?.topic === "error" ? latestData.data : null;

  return (
    <div className="space-y-4 border rounded-lg p-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Real-time Status</h3>
        <Badge variant="outline" className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          Live
        </Badge>
      </div>

      {/* Current Status */}
      {statusUpdate && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {getStatusIcon(statusUpdate.status)}
            <span className="font-medium">{formatStatus(statusUpdate.status)}</span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Progress</span>
              <span>{statusUpdate.progress}%</span>
            </div>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${statusUpdate.progress}%` }}
              />
            </div>
          </div>

          {/* Message */}
          {statusUpdate.message && (
            <p className="text-sm text-muted-foreground">{statusUpdate.message}</p>
          )}

          {/* Timestamp */}
          <p className="text-xs text-muted-foreground">
            Last updated: {new Date(statusUpdate.timestamp).toLocaleTimeString()}
          </p>
        </div>
      )}

      {/* Review Required Notice */}
      {reviewUpdate && reviewUpdate.requiresAction && (
        <div className="bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-orange-900 dark:text-orange-100">
                Human Review Required
              </p>
              <p className="text-orange-700 dark:text-orange-300">
                {reviewUpdate.message}
              </p>
              <p className="text-xs text-orange-600 dark:text-orange-400">
                {reviewUpdate.reviewItems.length} item(s) need review
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notice */}
      {errorUpdate && (
        <div className={`${errorUpdate.recoverable ? 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800' : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'} border rounded-lg p-3`}>
          <div className="flex items-start gap-2">
            <AlertCircle className={`h-4 w-4 ${errorUpdate.recoverable ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'} mt-0.5`} />
            <div className="space-y-1 text-sm">
              <p className={`font-medium ${errorUpdate.recoverable ? 'text-yellow-900 dark:text-yellow-100' : 'text-red-900 dark:text-red-100'}`}>
                {errorUpdate.recoverable ? 'Processing Issue (Retrying)' : 'Processing Failed'}
              </p>
              <p className={errorUpdate.recoverable ? 'text-yellow-700 dark:text-yellow-300' : 'text-red-700 dark:text-red-300'}>
                {errorUpdate.error}
              </p>
              {errorUpdate.recoverable && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400">
                  Attempting simpler analysis...
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completed Notice */}
      {completedUpdate && (
        <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-green-900 dark:text-green-100">
                Processing Complete!
              </p>
              <p className="text-green-700 dark:text-green-300">
                Confidence: {(completedUpdate.confidence * 100).toFixed(1)}%
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                {new Date(completedUpdate.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* All Updates Log */}
      {data && data.length > 0 && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
            View all updates ({data.length})
          </summary>
          <div className="mt-2 space-y-1 max-h-40 overflow-auto">
            {data.slice().reverse().map((update, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-muted-foreground border-l-2 border-border pl-2"
              >
                <span className="font-mono">{update.topic}</span>
                <span>•</span>
                <span className="truncate">
                  {JSON.stringify(update.data).slice(0, 100)}...
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case "review_required":
      return <AlertCircle className="h-4 w-4 text-orange-600" />;
    case "processing":
    case "extracting-text":
    case "analyzing":
      return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
    default:
      return <Clock className="h-4 w-4 text-gray-600" />;
  }
}

function formatStatus(status: string): string {
  return status
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

