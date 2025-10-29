"use client";

import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ReviewItemCard } from "@/components/review-item-card";
import { AlertCircle, FileText, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

interface ReviewItem {
  id: string;
  itemType: string;
  originalValue: string;
  aiSuggestion: any;
  confidenceScore: number;
  humanDecision: string | null;
  humanCorrections: any | null;
  reason?: string;
  explanation?: string;
  whatToLookFor?: string;
  suggestedAction?: string;
  exampleCorrection?: string;
}

interface ReviewDrawerProps {
  documentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewComplete?: () => void;
}

export function ReviewDrawer({ documentId, open, onOpenChange, onReviewComplete }: ReviewDrawerProps) {
  const [document, setDocument] = useState<any>(null);
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (documentId && open) {
      fetchReviewData();
    }
  }, [documentId, open]);

  const fetchReviewData = async () => {
    if (!documentId) return;

    try {
      setLoading(true);

      // Fetch document details and review items
      const [docResponse, reviewResponse] = await Promise.all([
        fetch(`/api/documents/${documentId}`).then(r => r.json()),
        fetch(`/api/documents/${documentId}/review-items`).then(r => r.json()),
      ]);

      if (docResponse.error) {
        toast.error("Failed to load document");
        console.error("Document fetch error:", docResponse.error);
        return;
      }

      if (reviewResponse.error) {
        toast.error("Failed to load review items");
        console.error("Review items fetch error:", reviewResponse.error);
        return;
      }

      setDocument(docResponse.document || docResponse);
      setReviewItems(reviewResponse.reviewItems || []);
    } catch (error) {
      console.error("Error fetching review data:", error);
      toast.error("Failed to load review data");
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (itemId: string, decision: "approved" | "rejected" | "corrected", corrections?: any) => {
    try {
      setSubmitting(true);

      const response = await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewItemId: itemId,
          decision,
          corrections,
          reviewerId: "demo-user",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      // Update the review item locally
      setReviewItems((items) =>
        items.map((item) =>
          item.id === itemId
            ? { ...item, humanDecision: decision, humanCorrections: corrections }
            : item
        )
      );

      toast.success(`Review ${decision}!`);

      // Check if all items are reviewed
      const allReviewed = reviewItems.every(
        (item) => item.id === itemId || item.humanDecision !== null
      );

      if (allReviewed) {
        toast.success("All items reviewed! Document processing complete.", {
          duration: 5000,
        });
        setTimeout(() => {
          onOpenChange(false);
          onReviewComplete?.();
        }, 1000);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const pendingItems = reviewItems.filter((item) => item.humanDecision === null);
  const reviewedItems = reviewItems.filter((item) => item.humanDecision !== null);
  const approvedCount = reviewItems.filter((item) => item.humanDecision === "approved").length;
  const rejectedCount = reviewItems.filter((item) => item.humanDecision === "rejected").length;
  const correctedCount = reviewItems.filter((item) => item.humanDecision === "corrected").length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="space-y-4 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Review
          </SheetTitle>
          <SheetDescription>
            Review AI-extracted data and make corrections where needed
          </SheetDescription>

          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : document ? (
            <div className="space-y-3">
              {/* Document Info */}
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{document?.filename || "Loading..."}</p>
                  <p className="text-xs text-muted-foreground">
                    {document?.status?.replace('_', ' ') || "review required"}
                  </p>
                </div>
              </div>

              {/* Progress Stats */}
              <div className="grid grid-cols-4 gap-2">
                <div className="text-center p-2 bg-muted rounded">
                  <div className="text-lg font-bold">{reviewItems.length}</div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
                <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                  <div className="text-lg font-bold text-green-600 dark:text-green-400 flex items-center justify-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    {approvedCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Approved</div>
                </div>
                <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
                  <div className="text-lg font-bold text-red-600 dark:text-red-400 flex items-center justify-center gap-1">
                    <XCircle className="h-4 w-4" />
                    {rejectedCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Rejected</div>
                </div>
                <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {correctedCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Corrected</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">
                    {reviewedItems.length}/{reviewItems.length} reviewed
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{
                      width: `${reviewItems.length > 0 ? (reviewedItems.length / reviewItems.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </SheetHeader>

        {/* Review Items */}
        <div className="space-y-6 py-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-32 w-full" />
                </div>
              ))}
            </div>
          ) : reviewItems.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No review items found</p>
            </div>
          ) : (
            <>
              {/* Pending Items */}
              {pendingItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    <h3 className="font-semibold">Needs Review ({pendingItems.length})</h3>
                  </div>
                  {pendingItems.map((item) => (
                    <ReviewItemCard
                      key={item.id}
                      item={item}
                      onDecision={handleDecision}
                      disabled={submitting}
                    />
                  ))}
                </div>
              )}

              {/* Reviewed Items */}
              {reviewedItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <h3 className="font-semibold">Reviewed ({reviewedItems.length})</h3>
                  </div>
                  {reviewedItems.map((item) => (
                    <div key={item.id} className="opacity-60">
                      <ReviewItemCard
                        item={item}
                        onDecision={handleDecision}
                        disabled={true}
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Completion Message */}
        {!loading && pendingItems.length === 0 && reviewItems.length > 0 && (
          <div className="sticky bottom-0 left-0 right-0 p-4 bg-green-50 dark:bg-green-900/20 border-t border-green-200 dark:border-green-800 rounded-t-lg">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">
                  All items reviewed!
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Document processing is complete
                </p>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

