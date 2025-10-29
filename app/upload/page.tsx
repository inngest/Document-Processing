import { DocumentUpload } from "@/components/document-upload";

export default function UploadPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Document Upload
          </h1>
          <p className="text-muted-foreground">
            Upload documents for AI-powered processing with human-in-the-loop review
          </p>
        </div>

        <DocumentUpload />

        <div className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Supported File Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="font-medium">PDF Documents</span>
              </div>
              <p className="text-muted-foreground text-xs ml-4">
                Invoices, contracts, reports
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <span className="font-medium">Images (PNG, JPG)</span>
              </div>
              <p className="text-muted-foreground text-xs ml-4">
                Scanned documents, receipts, photos
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-purple-500" />
                <span className="font-medium">Text Files</span>
              </div>
              <p className="text-muted-foreground text-xs ml-4">
                Plain text documents
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-orange-500" />
                <span className="font-medium">Size Limit: 10MB</span>
              </div>
              <p className="text-muted-foreground text-xs ml-4">
                Per file maximum
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

