"use client";

import { use, useEffect, useState } from "react";
import { ReviewItemCard } from "@/components/review-item-card";
import { DocumentStatusRealtime } from "@/components/document-status-realtime";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import Link from "next/link";

interface ReviewItem {
  id: string;
  documentId: string;
  itemType: string;
  originalValue: unknown;
  aiSuggestion: unknown;
  confidenceScore: number;
}

interface Document {
  id: string;
  filename: string;
  mimeType: string;
  fileSize: number;
  status: string;
}

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [document, setDocument] = useState<Document | null>(null);
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReviewItems();
  }, [id]);

  const fetchReviewItems = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/documents/${id}/review-items`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch review items");
      }

      const data = await response.json();
      setDocument(data.document);
      setReviewItems(data.reviewItems);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (
    itemId: string,
    decision: "approved" | "rejected" | "corrected",
    corrections?: unknown
  ) => {
    try {
      const response = await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: id,
          itemId,
          decision,
          corrections,
          reviewerId: "current-user", // TODO: Get from auth
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      const result = await response.json();

      // Remove the reviewed item from the list
      setReviewItems((items) => items.filter((item) => item.id !== itemId));

      if (result.allComplete) {
        // Show success message
        alert("All items reviewed! Workflow resumed.");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">
          <p className="text-red-600">Error: {error}</p>
          <Button asChild className="mt-4">
            <Link href="/review">Back to Review Queue</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">
          <p>Document not found</p>
          <Button asChild className="mt-4">
            <Link href="/review">Back to Review Queue</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/review">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Review Document</h1>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <FileText className="h-4 w-4" />
              {document.filename}
            </p>
          </div>
        </div>

        {/* Real-time Status */}
        <DocumentStatusRealtime documentId={id} />

        {/* Review Items */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Items Needing Review ({reviewItems.length})
            </h2>
          </div>

          {reviewItems.length === 0 ? (
            <div className="text-center py-12 border rounded-lg bg-secondary/50">
              <p className="text-muted-foreground">
                ✅ All items have been reviewed!
              </p>
              <Button asChild className="mt-4">
                <Link href="/review">Back to Review Queue</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {reviewItems.map((item) => (
                <ReviewItemCard
                  key={item.id}
                  item={item}
                  onDecision={handleDecision}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

