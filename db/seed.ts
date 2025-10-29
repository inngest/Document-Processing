import { db } from "./index";
import { documents, processingResults, reviewItems, contacts, batches, auditLogs } from "./schema";
import { 
  createDocumentId, 
  createBatchId, 
  createReviewItemId, 
  createProcessingResultId,
  createContactId,
  createAuditLogId 
} from "./utils";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create sample batch
  const batchId = createBatchId();
  await db.insert(batches).values({
    id: batchId,
    name: "Q4 2025 Documents",
    totalDocuments: 3,
    completedDocuments: 1,
    failedDocuments: 0,
    status: "processing",
    createdBy: "admin",
  });
  console.log("✅ Created batch");

  // Create sample contacts
  const contactId1 = createContactId();
  const contactId2 = createContactId();
  await db.insert(contacts).values([
    {
      id: contactId1,
      email: "reviewer@example.com",
      name: "Jane Reviewer",
      role: "reviewer",
      notificationPreferences: JSON.stringify({ 
        email: true, 
        reviewRequired: true 
      }),
    },
    {
      id: contactId2,
      email: "manager@example.com",
      name: "John Manager",
      role: "manager",
      notificationPreferences: JSON.stringify({ 
        email: true, 
        approvalRequired: true 
      }),
    },
  ]);
  console.log("✅ Created contacts");

  // Create sample documents
  const doc1Id = createDocumentId();
  const doc2Id = createDocumentId();
  const doc3Id = createDocumentId();

  await db.insert(documents).values([
    {
      id: doc1Id,
      filename: "invoice_2025_001.pdf",
      filePath: "/uploads/invoice_2025_001.pdf",
      fileSize: 245678,
      mimeType: "application/pdf",
      status: "completed",
      batchId: batchId,
    },
    {
      id: doc2Id,
      filename: "contract_draft.pdf",
      filePath: "/uploads/contract_draft.pdf",
      fileSize: 1024000,
      mimeType: "application/pdf",
      status: "review_required",
      batchId: batchId,
    },
    {
      id: doc3Id,
      filename: "receipt_scan.jpg",
      filePath: "/uploads/receipt_scan.jpg",
      fileSize: 512000,
      mimeType: "image/jpeg",
      status: "processing",
      batchId: batchId,
    },
  ]);
  console.log("✅ Created documents");

  // Create processing result for completed document
  const result1Id = createProcessingResultId();
  await db.insert(processingResults).values({
    id: result1Id,
    documentId: doc1Id,
    extractedText: "INVOICE #2025-001\nDate: January 15, 2025\nAmount: $1,234.56\nVendor: Acme Corp",
    aiAnalysis: JSON.stringify({
      entities: [
        { type: "invoice_number", value: "2025-001", confidence: 0.95 },
        { type: "amount", value: "$1,234.56", confidence: 0.98 },
        { type: "vendor", value: "Acme Corp", confidence: 0.92 },
      ],
      classification: {
        type: "invoice",
        confidence: 0.96,
        categories: ["financial", "invoice"],
      },
      sentiment: {
        sentiment: "neutral",
        score: 0.5,
        confidence: 0.85,
      },
      confidence: 0.94,
      lowConfidenceItems: [],
    }),
    confidenceScore: 0.94,
    finalResults: JSON.stringify({
      status: "approved",
      processedAt: new Date().toISOString(),
    }),
  });
  console.log("✅ Created processing result");

  // Create review items for document requiring review
  const reviewItem1Id = createReviewItemId();
  const reviewItem2Id = createReviewItemId();

  await db.insert(reviewItems).values([
    {
      id: reviewItem1Id,
      documentId: doc2Id,
      itemType: "entity",
      originalValue: JSON.stringify({ type: "date", value: "unclear" }),
      aiSuggestion: JSON.stringify({ type: "date", value: "2025-01-20" }),
      confidenceScore: 0.65,
      humanDecision: null,
      humanCorrections: null,
      reviewerId: null,
      reviewedAt: null,
    },
    {
      id: reviewItem2Id,
      documentId: doc2Id,
      itemType: "classification",
      originalValue: JSON.stringify({ type: "unknown", value: null }),
      aiSuggestion: JSON.stringify({ type: "contract", value: "service_agreement" }),
      confidenceScore: 0.72,
      humanDecision: null,
      humanCorrections: null,
      reviewerId: null,
      reviewedAt: null,
    },
  ]);
  console.log("✅ Created review items");

  // Create audit logs
  const auditLog1Id = createAuditLogId();
  const auditLog2Id = createAuditLogId();

  await db.insert(auditLogs).values([
    {
      id: auditLog1Id,
      entityType: "document",
      entityId: doc1Id,
      action: "created",
      userId: "admin",
      changes: JSON.stringify({ 
        filename: "invoice_2025_001.pdf",
        status: "uploaded" 
      }),
    },
    {
      id: auditLog2Id,
      entityType: "document",
      entityId: doc1Id,
      action: "completed",
      userId: "system",
      changes: JSON.stringify({ 
        status: { from: "processing", to: "completed" },
        confidence: 0.94 
      }),
    },
  ]);
  console.log("✅ Created audit logs");

  console.log("\n🎉 Database seeded successfully!");
  console.log("\nSample data created:");
  console.log(`- 1 batch (${batchId})`);
  console.log(`- 2 contacts`);
  console.log(`- 3 documents`);
  console.log(`- 1 processing result`);
  console.log(`- 2 review items`);
  console.log(`- 2 audit logs`);
}

seed()
  .catch((error) => {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  })
  .finally(() => {
    console.log("\n✨ Seeding complete!");
    process.exit(0);
  });

