/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText } from "lucide-react";
import { toast } from "sonner";

interface AnalysisDrawerProps {
  documentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnalysisDrawer({
  documentId,
  open,
  onOpenChange,
}: AnalysisDrawerProps) {
  const [document, setDocument] = useState<any>(null);
  const [finalResult, setFinalResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (documentId && open) {
      fetchAnalysisData();
    }
  }, [documentId, open]);

  const fetchAnalysisData = async () => {
    if (!documentId) return;

    try {
      setLoading(true);

      // Fetch document details and review items
      const [docResponse, finalResultsResponse] = await Promise.all([
        fetch(`/api/documents/${documentId}`).then((r) => r.json()),
        fetch(`/api/documents/${documentId}/final-results`).then((r) =>
          r.json()
        ),
      ]);

      if (docResponse.error) {
        toast.error("Failed to load document");
        console.error("Document fetch error:", docResponse.error);
        return;
      }

      if (finalResultsResponse.error) {
        toast.error("Failed to load final results");
        console.error("Final results fetch error:", finalResultsResponse.error);
        return;
      }

      setDocument(docResponse.document || docResponse);
      setFinalResult(finalResultsResponse.data || {});
    } catch (error) {
      console.error("Error fetching final results data:", error);
      toast.error("Failed to load review data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl overflow-y-auto"
      >
        <SheetHeader className="space-y-4 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Analysis
          </SheetTitle>
          <SheetDescription>
            Analysis performed on the document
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
                  <p className="text-sm font-medium truncate">
                    {document?.filename || "Loading..."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {document?.status?.replace("_", " ") || "review required"}
                  </p>
                </div>
              </div>

              <div className="flex">
                <div>
                  {Object.entries(finalResult.keyPoints || []).map(
                    ([key, value]) => (
                      <div key={key} className="mt-2">
                        <p className="text-sm text-muted-foreground">
                          {value as string}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}
