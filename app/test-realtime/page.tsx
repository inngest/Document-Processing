"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocumentStatusRealtime } from "@/components/document-status-realtime";
import { PlayCircle, Sparkles } from "lucide-react";

export default function TestRealtimePage() {
  const [documentId, setDocumentId] = useState("");
  const [subscribedDocId, setSubscribedDocId] = useState("");

  const handleTriggerTest = async () => {
    try {
      // Trigger a test processing workflow
      const testDocId = `doc_test_${Date.now()}`;
      
      const response = await fetch("/api/inngest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "document.uploaded",
          data: {
            documentId: testDocId,
            filename: "test-document.pdf",
            mimeType: "application/pdf",
            fileSize: 1024,
            filePath: "/uploads/test.pdf",
          },
        }),
      });

      if (response.ok) {
        setDocumentId(testDocId);
        setSubscribedDocId(testDocId);
      }
    } catch (error) {
      console.error("Error triggering test:", error);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            Real-time Updates Test
          </h1>
          <p className="text-muted-foreground">
            Test Inngest real-time channels and subscriptions
          </p>
        </div>

        {/* Test Trigger */}
        <div className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">1. Trigger a Test Workflow</h2>
          <p className="text-sm text-muted-foreground">
            This will create a fake document processing job and show real-time updates
          </p>
          <Button onClick={handleTriggerTest} className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4" />
            Trigger Test Processing
          </Button>
          {documentId && (
            <p className="text-xs text-muted-foreground">
              Triggered document: <code className="bg-secondary px-1 py-0.5 rounded">{documentId}</code>
            </p>
          )}
        </div>

        {/* Manual Subscribe */}
        <div className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">2. Subscribe to a Document</h2>
          <p className="text-sm text-muted-foreground">
            Enter a document ID to watch its real-time updates
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="doc_123 or use generated ID above"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
            />
            <Button
              onClick={() => setSubscribedDocId(documentId)}
              disabled={!documentId}
            >
              Subscribe
            </Button>
          </div>
        </div>

        {/* Real-time Status Display */}
        {subscribedDocId && (
          <div className="border-2 border-primary/20 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">3. Live Status Updates</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Watching document: <code className="bg-secondary px-1 py-0.5 rounded">{subscribedDocId}</code>
            </p>
            <DocumentStatusRealtime documentId={subscribedDocId} />
          </div>
        )}

        {/* Instructions */}
        {!subscribedDocId && (
          <div className="border rounded-lg p-6 space-y-4 bg-secondary/50">
            <h3 className="font-semibold">How it works:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>Click "Trigger Test Processing" to start a fake workflow</li>
              <li>The system will generate a document ID and start processing</li>
              <li>Watch real-time updates appear automatically</li>
              <li>You'll see progress bars, status changes, and notifications</li>
              <li>If confidence is low, you'll see a "Review Required" notice</li>
            </ol>
          </div>
        )}

        {/* Developer Info */}
        <details className="border rounded-lg p-6">
          <summary className="font-semibold cursor-pointer">Developer Info</summary>
          <div className="mt-4 space-y-2 text-sm">
            <p className="font-medium">Channels & Topics:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
              <li>
                <code className="bg-secondary px-1 py-0.5 rounded">document-{`{id}`}</code> channel
                <ul className="list-disc list-inside ml-6 mt-1">
                  <li>status: Processing progress updates</li>
                  <li>review: Human review requirements</li>
                  <li>error: Error notifications</li>
                  <li>completed: Completion events</li>
                </ul>
              </li>
            </ul>
            <p className="font-medium mt-4">Files:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
              <li><code>inngest/channels.ts</code> - Channel definitions</li>
              <li><code>app/actions/subscription-tokens.ts</code> - Token generation</li>
              <li><code>inngest/functions/process-document.ts</code> - Processing workflow</li>
              <li><code>components/document-status-realtime.tsx</code> - Status display</li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}

