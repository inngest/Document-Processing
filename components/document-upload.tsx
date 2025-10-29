"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, FileText, Loader2, CheckCircle, XCircle } from "lucide-react";

interface UploadResponse {
  success: boolean;
  document?: {
    id: string;
    filename: string;
    size: string;
    type: string;
    status: string;
  };
  error?: string;
  details?: string;
}

export function DocumentUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data: UploadResponse = await response.json();
      setResult(data);

      if (data.success) {
        setFile(null);
        // Reset file input
        const input = document.getElementById("file-input") as HTMLInputElement;
        if (input) input.value = "";
      }
    } catch (error) {
      setResult({
        success: false,
        error: "Upload failed",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl space-y-6">
      {/* Upload Area */}
      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center space-y-4">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Upload Document</h3>
          <p className="text-sm text-muted-foreground">
            PDF, PNG, JPG, or TXT • Max 10MB
          </p>
        </div>

        <div className="space-y-4">
          <Input
            id="file-input"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.txt"
            onChange={handleFileChange}
            className="cursor-pointer"
          />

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
                  "Upload"
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div
          className={`p-4 rounded-lg border ${
            result.success
              ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
              : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
          }`}
        >
          <div className="flex items-start gap-3">
            {result.success ? (
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1 space-y-1">
              <p className="font-semibold text-sm">
                {result.success ? "Upload Successful!" : "Upload Failed"}
              </p>
              {result.success && result.document && (
                <div className="text-sm space-y-1">
                  <p>
                    <span className="text-muted-foreground">File:</span>{" "}
                    {result.document.filename}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Size:</span>{" "}
                    {result.document.size}
                  </p>
                  <p>
                    <span className="text-muted-foreground">ID:</span>{" "}
                    <code className="text-xs bg-background/50 px-1 py-0.5 rounded">
                      {result.document.id}
                    </code>
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    ✅ Document uploaded and workflow triggered
                  </p>
                </div>
              )}
              {!result.success && (
                <div className="text-sm">
                  <p>{result.error}</p>
                  {result.details && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {result.details}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="text-xs text-muted-foreground space-y-1 border-t pt-4">
        <p className="font-medium">How it works:</p>
        <ol className="list-decimal list-inside space-y-1 ml-2">
          <li>File is saved to local <code>/uploads</code> folder</li>
          <li>Metadata stored in SQLite database</li>
          <li>Inngest workflow triggered for processing</li>
          <li>AI analysis will begin automatically</li>
        </ol>
      </div>
    </div>
  );
}

