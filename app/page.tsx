"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  TrendingUp,
} from "lucide-react";
import { UploadWithMonitor } from "@/components/upload-with-monitor";
import { NotificationBell } from "@/components/notification-bell";
import { ReviewDrawer } from "@/components/review-drawer";
import { AnalysisDrawer } from "@/components/analysis-drawer";

interface DocumentStats {
  total: number;
  completed: number;
  processing: number;
  reviewRequired: number;
  failed: number;
}

interface RecentDocument {
  id: string;
  filename: string;
  status: string;
  createdAt: Date;
}

interface PendingDocument {
  id: string;
  filename: string;
  pendingReviewCount: number;
  status: string;
  createdAt: Date;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DocumentStats>({
    total: 0,
    completed: 0,
    processing: 0,
    reviewRequired: 0,
    failed: 0,
  });
  const [recentDocs, setRecentDocs] = useState<RecentDocument[]>([]);
  const [pendingDocs, setPendingDocs] = useState<PendingDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewDrawerOpen, setReviewDrawerOpen] = useState(false);
  const [analysisDrawerOpen, setAnalysisDrawerOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null
  );

  useEffect(() => {
    fetchDashboardData();
    fetchPendingDocs();

    // Refresh every 5 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchPendingDocs();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/documents/stats");

      if (response.ok) {
        const data = await response.json();

        // Update stats
        if (data.stats) {
          setStats(data.stats);
        }

        // Update recent documents
        if (data.recentDocuments) {
          setRecentDocs(data.recentDocuments);
        }
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingDocs = async () => {
    try {
      const response = await fetch("/api/documents/pending-review");
      if (response.ok) {
        const data = await response.json();
        setPendingDocs(data.documents || []);
      }
    } catch (error) {
      console.error("Error fetching pending documents:", error);
    }
  };

  const openReviewDrawer = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setReviewDrawerOpen(true);
  };
  const openAnalysisDrawer = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setAnalysisDrawerOpen(true);
  };

  const handleReviewComplete = () => {
    // Refresh data after review is complete
    fetchDashboardData();
    fetchPendingDocs();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                Document Processing Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                AI-powered analysis with human-in-the-loop review
              </p>
            </div>
            <div className="flex items-center gap-2">
              <NotificationBell onDocumentClick={openReviewDrawer} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.completed}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                    <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.reviewRequired}</p>
                    <p className="text-xs text-muted-foreground">Need Review</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                    <Activity className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.processing}</p>
                    <p className="text-xs text-muted-foreground">Processing</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Review Queue */}
            {pendingDocs.length > 0 && (
              <Card className="p-6 border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    Review Queue
                    <Badge variant="destructive">{pendingDocs.length}</Badge>
                  </h2>
                </div>
                <div className="space-y-2">
                  {pendingDocs.slice(0, 5).map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => openReviewDrawer(doc.id)}
                      className="w-full flex items-center justify-between p-4 border rounded-lg hover:bg-background transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                          <FileText className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {doc.filename}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {doc.pendingReviewCount > 0
                              ? `${doc.pendingReviewCount} item${
                                  doc.pendingReviewCount !== 1 ? "s" : ""
                                } need review`
                              : "Ready for review"}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Review
                      </Button>
                    </button>
                  ))}
                  {pendingDocs.length > 5 && (
                    <p className="text-xs text-center text-muted-foreground pt-2">
                      + {pendingDocs.length - 5} more documents
                    </p>
                  )}
                </div>
              </Card>
            )}

            {/* Activity Feed */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Recent Activity
                </h2>
              </div>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm">Loading...</p>
                </div>
              ) : stats.total === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No documents yet</p>
                  <p className="text-sm mt-1">
                    Upload your first document to get started
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Review Alert */}
                  <div className="text-sm text-muted-foreground">
                    {stats.reviewRequired > 0 ? (
                      <div className="flex items-center gap-2 p-3 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        <span className="text-orange-900 dark:text-orange-100">
                          {stats.reviewRequired} document
                          {stats.reviewRequired !== 1 ? "s" : ""} need
                          {stats.reviewRequired === 1 ? "s" : ""} your review
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="ml-auto"
                          onClick={() =>
                            pendingDocs.length > 0 &&
                            openReviewDrawer(pendingDocs[0].id)
                          }
                        >
                          Review Now
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-green-900 dark:text-green-100">
                          All caught up! No pending reviews.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Recent Documents */}
                  {recentDocs.length > 0 && (
                    <div className="space-y-2 mt-4">
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">
                        Recent Documents
                      </h3>
                      {recentDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className={`flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors ${
                            doc.status === "completed" ? "cursor-pointer" : ""
                          }`}
                          onClick={() =>
                            doc.status === "completed" &&
                            openAnalysisDrawer(doc.id)
                          }
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {doc.filename}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {doc.createdAt
                                  ? new Date(doc.createdAt).toLocaleString()
                                  : "Unknown date"}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={
                              doc.status === "completed"
                                ? "default"
                                : doc.status === "review_required"
                                ? "destructive"
                                : doc.status === "failed"
                                ? "destructive"
                                : "secondary"
                            }
                            className="flex-shrink-0"
                          >
                            {doc.status.replace("_", " ")}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Right Column - Upload */}
          <div className="space-y-6">
            <UploadWithMonitor />

            {/* Info Card */}
            <Card className="p-6">
              <h3 className="font-semibold mb-3">How It Works</h3>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">1.</span>
                  <span>Upload a document (PDF, image, or text)</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">2.</span>
                  <span>AI analyzes and extracts information</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">3.</span>
                  <span>Low confidence items flagged for review</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">4.</span>
                  <span>You approve, reject, or correct as needed</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">5.</span>
                  <span>Workflow completes automatically</span>
                </li>
              </ol>
            </Card>

            {/* Features */}
            <Card className="p-6">
              <h3 className="font-semibold mb-3">Features</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>Real-time processing updates</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>AI-powered analysis</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>Human-in-the-loop review</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>Automatic workflow resumption</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Review Drawer */}
      <ReviewDrawer
        documentId={selectedDocumentId}
        open={reviewDrawerOpen}
        onOpenChange={setReviewDrawerOpen}
        onReviewComplete={handleReviewComplete}
      />
      {/* Analysis Drawer */}
      <AnalysisDrawer
        documentId={selectedDocumentId}
        open={analysisDrawerOpen}
        onOpenChange={setAnalysisDrawerOpen}
      />
    </div>
  );
}
