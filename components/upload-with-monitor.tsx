"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2 } from "lucide-react";
import { DocumentStatusRealtime } from "./document-status-realtime";
import { toast } from "sonner";
import { documentTemplates } from "@/lib/document-templates";

export function UploadWithMonitor() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<string>("general");
  const [customInstructions, setCustomInstructions] = useState<string>("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploadedDocId(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);
      if (customInstructions.trim()) {
        formData.append("customInstructions", customInstructions.trim());
      }

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.document) {
        setUploadedDocId(data.document.id);
        setFile(null);
        
        // Reset file input
        const input = document.getElementById("file-input") as HTMLInputElement;
        if (input) input.value = "";

        // Show success toast
        toast.success("Document uploaded!", {
          description: `${data.document.filename} is now processing`,
        });
      } else {
        toast.error("Upload failed", {
          description: data.error || "Please try again",
        });
      }
    } catch (error) {
      toast.error("Upload failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            <h3 className="font-semibold">Upload Document</h3>
          </div>

          <div className="space-y-4">
            {/* File Input */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Select Document
              </label>
              <Input
                id="file-input"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt"
                onChange={handleFileChange}
                disabled={uploading}
              />
            </div>

            {/* Document Type Selection */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Document Type
              </label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                disabled={uploading}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {documentTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.icon} {template.name} - {template.description}
                  </option>
                ))}
              </select>
              {documentType && (
                <p className="text-xs text-muted-foreground mt-2">
                  {documentTemplates.find((t) => t.id === documentType)?.focusAreas.join(" • ")}
                </p>
              )}
            </div>

            {/* Custom Instructions */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Additional Instructions (optional)
              </label>
              <Textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="E.g., 'Pay special attention to payment terms' or 'Extract all contact emails'"
                disabled={uploading}
                rows={2}
                className="text-sm"
              />
            </div>

            {file && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-md">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <div className="text-sm">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  size="sm"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload & Process"
                  )}
                </Button>
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Supported: PDF, PNG, JPG, TXT • Max 10MB
          </p>
        </div>
      </Card>

      {/* Real-time Monitor */}
      {uploadedDocId && (
        <div className="space-y-2">
          <h3 className="font-semibold">Live Processing Status</h3>
          <DocumentStatusRealtime documentId={uploadedDocId} />
        </div>
      )}
    </div>
  );
}

