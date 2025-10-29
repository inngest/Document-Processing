"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Bell, AlertCircle, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface PendingDocument {
  id: string;
  filename: string;
  pendingReviewCount: number;
}

interface NotificationBellProps {
  onDocumentClick?: (documentId: string) => void;
}

export function NotificationBell({ onDocumentClick }: NotificationBellProps = {}) {
  const [pendingDocs, setPendingDocs] = useState<PendingDocument[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPendingReviews();
    
    // Poll every 10 seconds
    const interval = setInterval(fetchPendingReviews, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchPendingReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/documents/pending-review");
      
      if (response.ok) {
        const data = await response.json();
        setPendingDocs(data.documents || []);
      }
    } catch (error) {
      console.error("Error fetching pending reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  // Count total review items across all documents
  // If no review items are counted but documents exist, count the documents themselves
  const totalReviewItems = pendingDocs.reduce((sum, doc) => sum + doc.pendingReviewCount, 0);
  const totalPending = totalReviewItems > 0 ? totalReviewItems : pendingDocs.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="icon" 
          className="relative"
        >
          <Bell className={cn(
            "h-4 w-4 transition-colors",
            totalPending > 0 && "text-orange-600 dark:text-orange-400"
          )} />
          {totalPending > 0 && (
            <>
              {/* Pulsing red dot for visual indicator */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              
              {/* Badge with count */}
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-6 w-6 flex items-center justify-center p-0 text-[11px] font-bold border-2 border-background shadow-md z-10"
              >
                {totalPending > 99 ? "99+" : totalPending}
              </Badge>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-h-[500px] overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="font-semibold">Notifications</span>
            {totalPending > 0 && (
              <Badge variant="destructive" className="ml-1">
                {totalPending}
              </Badge>
            )}
          </div>
          {loading && <span className="text-xs text-muted-foreground">Checking...</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {pendingDocs.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            <div className="flex justify-center mb-3">
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                <Bell className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="font-medium text-foreground">No pending reviews</p>
            <p className="text-xs mt-1">You're all caught up! 🎉</p>
          </div>
        ) : (
          <>
            <div className="max-h-[400px] overflow-y-auto">
              {pendingDocs.map((doc) => (
                <DropdownMenuItem key={doc.id} className="p-0">
                  <button 
                    onClick={() => onDocumentClick?.(doc.id)}
                    className="cursor-pointer block px-2 py-3 hover:bg-accent transition-colors w-full text-left"
                  >
                    <div className="flex items-start gap-3 w-full">
                      <div className="relative">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                          <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        {/* Small pulsing dot */}
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                          <p className="text-sm font-medium truncate text-foreground">
                            {doc.filename}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {doc.pendingReviewCount > 0 
                              ? `${doc.pendingReviewCount} item${doc.pendingReviewCount !== 1 ? 's' : ''}`
                              : 'Ready to review'}
                          </Badge>
                          <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                            Review needed
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </DropdownMenuItem>
              ))}
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

