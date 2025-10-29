# Documentation Index

This directory contains all documentation for the Human-in-the-Loop Document Processing application.

## Quick Start

- [Project Overview](#project-overview)
- [Setup Guides](#setup-guides)
- [Completed Features](#completed-features)
- [Architecture](#architecture)

---

## Project Overview

**Human-in-the-Loop Document Processing Application**

An AI-powered document processing system with human oversight for quality assurance. Built with:
- **Next.js 15** - Full-stack framework
- **Inngest** - Workflow orchestration and real-time updates
- **AI SDK (OpenAI)** - Document analysis and entity extraction
- **Drizzle ORM + SQLite** - Database and type safety
- **shadcn/ui** - UI components

### Key Capabilities
- 📄 Upload documents (PDF, images, text)
- 🤖 AI-powered text extraction and analysis
- 🎯 Confidence-based flagging for human review
- 👤 Human review interface for corrections
- 🔄 Real-time processing updates
- ✅ Human-verified final results

---

## Setup Guides

### Initial Setup
1. [Drizzle Kit Guide](../DRIZZLE_KIT_GUIDE.md) - Database management
2. [Inngest Realtime Setup](../INNGEST_REALTIME_SETUP.md) - Real-time configuration
3. [AI Analysis Guide](../AI_ANALYSIS_GUIDE.md) - AI integration
4. [Testing Guide](../TESTING_GUIDE.md) - How to test the application

### Configuration Files
- `package.json` - Dependencies and scripts
- `drizzle.config.ts` - Database configuration
- `.env.local` - Environment variables (create from template)

---

## Completed Features

All completed feature documentation is in [`completed-features/`](./completed-features/):

### 1. [Task 7b: Enhanced Review System](./completed-features/TASK_7B_COMPLETE.md)
**Status:** ✅ Complete

Three major improvements to the review workflow:

**a) Apply Human Review Decisions**
- Created `lib/ai/review-merger.ts` with merge logic
- Approved → Keep with 100% confidence
- Rejected → Remove from results
- Corrected → Replace with human value
- Final results now include human corrections

**b) Improved AI Feedback**
- Enhanced schemas with explanation fields
- AI provides reasoning for confidence scores
- Review UI shows color-coded feedback:
  - 🔵 Blue: "What AI Found"
  - 🟣 Purple: "What to Review"
  - 🟢 Green: "Suggested Action"

**c) Document Type Templates**
- 8 templates: Invoice, Contract, Receipt, Meeting Notes, Letter, Form, Report, General
- Upload form has type selection + custom instructions
- AI uses template guidance for targeted analysis

**Files Changed:** 12 files (4 new, 8 modified)

---

### 2. [Error Handling & Recovery](./completed-features/ERROR_HANDLING_FIX.md)
**Status:** ✅ Complete

Added automatic retry and error recovery:

**Features:**
- Retry with simpler prompt on AI failure
- Real-time error notifications (yellow = retrying, red = failed)
- Better error logging for debugging
- Graceful degradation

**Files Changed:**
- `inngest/functions/process-document.ts` - Retry logic
- `lib/ai/document-analysis.ts` - Better logging
- `components/document-status-realtime.tsx` - Error UI

---

### 3. [Review UX Improvements](./completed-features/REVIEW_UX_IMPROVEMENTS.md)
**Status:** ✅ Complete

Made review interface user-friendly:

**Before:**
- Raw JSON displayed
- Required JSON input for corrections
- Confusing and error-prone

**After:**
- Human-readable AI suggestions (formatted text)
- Simple text input for corrections (no JSON needed)
- Smart parser (accepts both simple text and JSON)
- Better error messages

**Example:**
```
AI Shows:
Value: "sometime next week"
Type: date
Confidence: 60%

You Type: January 15, 2025

✅ System automatically creates proper correction object
```

**Files Changed:**
- `components/review-item-card.tsx` - All improvements

---

### 4. [Dashboard Stats Fix](./completed-features/DASHBOARD_FIX.md)
**Status:** ✅ Complete

Fixed dashboard to show real statistics:

**Features:**
- New `/api/documents/stats` endpoint
- Auto-refresh every 5 seconds
- Shows: Total, Completed, Processing, Review Required counts
- Recent documents list with status badges
- Color-coded status indicators

**Before:** All stats showed 0

**After:** Live updating stats with recent activity

**Files Changed:**
- `app/api/documents/stats/route.ts` (NEW) - Stats API
- `app/page.tsx` - Updated dashboard

---

### 5. [AI Schema Validation Fix](./completed-features/AI_SCHEMA_FIX.md)
**Status:** ✅ Complete

Three-tier fallback system prevents AI failures:

**Tier 1:** Try with user's custom instructions
**Tier 2:** Retry with simple general prompt
**Tier 3:** Return minimal fallback (manual review required)

**Additional Fixes:**
- Entity type filtering (removes invalid types)
- Clearer AI prompts (specifies allowed types)
- Better error notifications at each tier

**Result:** Workflow NEVER crashes, always completes

**Files Changed:**
- `inngest/functions/process-document.ts` - Three-tier fallback
- `lib/ai/document-analysis.ts` - Entity filtering & prompts

---

### 6. [HITL Purpose & Value Explained](./completed-features/HITL_PURPOSE_EXPLAINED.md)
**Status:** 📖 Documentation

Comprehensive explanation of HITL document processing:

**Covers:**
- What HITL solves (accuracy + speed)
- Real-world use cases (invoices, contracts, KYC)
- Value chain (document → data → business systems)
- What's built vs what's missing
- Next steps for complete solution

**Key Insight:**
HITL extracts structured data from unstructured documents so it can be exported and used by other business systems (accounting software, CRMs, databases, etc.)

**New API:**
- `/api/documents/[id]/final-results` - Get extracted data

---

### 7. [Notification Bell Enhancement](./completed-features/NOTIFICATION_BELL_ENHANCEMENT.md)
**Status:** ✅ Complete

Enhanced notification system with highly visible indicators:

**Features:**
- 🔴 Pulsing red dot on bell icon when notifications exist
- 🔢 Badge showing count of pending items (shows "99+" for large numbers)
- 🟠 Bell icon changes color (gray → orange) when notifications present
- 📋 Improved dropdown with better layout and spacing
- 🔄 Auto-refreshes every 10 seconds
- 🌓 Works in light and dark modes

**Visual Indicators:**
- Empty state: Gray bell, no indicators
- With notifications: Orange bell + pulsing red dot + count badge

**Files Changed:** `components/notification-bell.tsx`

---

### 8. [Unified Dashboard Interface](./completed-features/UNIFIED_DASHBOARD_INTERFACE.md)
**Status:** ✅ Complete

Single-page dashboard with slide-out review drawer for seamless workflow:

**Features:**
- 📋 **Review Queue Section** - All pending documents on main dashboard
- 🔄 **Review Drawer** - Slide-out panel for reviewing without navigation
- 📊 **Real-time Progress** - See upload/processing while reviewing
- 🎯 **Click-to-Review** - From queue, notifications, or activity feed
- ✨ **Auto-Complete** - Drawer closes when review done
- 📱 **Responsive** - Works on all screen sizes

**User Benefits:**
- No page navigation required
- Everything visible at once
- Perfect for demos and presentations
- Real-time updates always visible
- Seamless workflow from upload to complete

**Files Changed:**
- `components/review-drawer.tsx` (NEW) - Full review interface
- `app/page.tsx` - Added queue and drawer integration
- `components/notification-bell.tsx` - Triggers drawer instead of navigate

---

### 9. [Compact Review UI](./completed-features/COMPACT_REVIEW_UI.md)
**Status:** ✅ Complete

Condensed review items with expandable details for efficient review:

**Features:**
- 📦 **67% Smaller Cards** - Compact design shows more items at once
- 🔽 **Expandable Details** - Show/hide AI context on demand
- ⚡ **Quick Actions** - Approve/reject without expanding
- 👀 **Better Overview** - See 3-4 items at once instead of scrolling
- 🎯 **Always Visible** - Correction input and buttons always accessible

**Before/After:**
- Before: ~600px per item, 1 visible
- After: ~200px per item, 3-4 visible

**Also Fixed:**
- Review submission API (was failing)
- Document metadata endpoint (new)

**Files Changed:**
- `components/review-item-card.tsx` - Compact redesign
- `app/api/review/submit/route.ts` - Fixed API compatibility
- `app/api/documents/[id]/route.ts` (NEW) - Document metadata

---

## Architecture

### Tech Stack

```
Frontend:
├─ Next.js 15 (App Router)
├─ React
├─ shadcn/ui components
├─ Tailwind CSS
└─ TypeScript

Backend:
├─ Next.js API Routes
├─ Server Actions
├─ Inngest (workflows + realtime)
└─ TypeScript

Database:
├─ SQLite (local dev)
├─ Drizzle ORM
├─ better-sqlite3
└─ Type-safe schema

AI:
├─ AI SDK (Vercel)
├─ OpenAI GPT-4o-mini
└─ Structured output (Zod schemas)

File Storage:
└─ Local filesystem (/uploads)
```

### Workflow Architecture

```
┌─────────────┐
│   Upload    │
│  Document   │
└──────┬──────┘
       │
       ↓
┌─────────────────────┐
│  Inngest Workflow   │
│  (process-document) │
├─────────────────────┤
│ 1. Extract Text     │
│ 2. AI Analysis      │
│ 3. Confidence Check │
│ 4. Store Results    │
└──────┬──────┬───────┘
       │      │
   High │     │ Low
Confidence   Confidence
       │      │
       │      ↓
       │  ┌──────────────┐
       │  │ waitForEvent │
       │  │ (24h timeout)│
       │  └───────┬──────┘
       │          │
       │          ↓
       │  ┌──────────────┐
       │  │    Human     │
       │  │    Review    │
       │  └───────┬──────┘
       │          │
       │          ↓
       │  ┌──────────────┐
       │  │    Merge     │
       │  │  Decisions   │
       │  └───────┬──────┘
       │          │
       └──────────┴───────
                  │
                  ↓
         ┌────────────────┐
         │ Final Results  │
         │ (100% verified)│
         └────────────────┘
```

### Real-time Architecture

```
Inngest Function
      ↓
   publish()
      ↓
Inngest Realtime Channel
      ↓
useInngestSubscription (React Hook)
      ↓
UI Updates in Real-time

Topics:
- status (progress updates)
- review (review required)
- completed (processing done)
- error (errors/retries)
```

### Database Schema

```
documents
├─ id (PK)
├─ filename
├─ filePath
├─ fileSize
├─ mimeType
├─ status (uploaded/processing/review_required/completed/failed)
├─ batchId (optional)
└─ timestamps

processing_results
├─ id (PK)
├─ documentId (FK)
├─ extractedText
├─ aiAnalysis (JSON)
├─ confidenceScore
└─ finalResults (JSON) ← Human-verified

review_items
├─ id (PK)
├─ documentId (FK)
├─ itemType (entity/classification/sentiment)
├─ originalValue
├─ aiSuggestion (JSON)
├─ confidenceScore
├─ humanDecision (approved/rejected/corrected)
├─ humanCorrections (JSON)
├─ reviewerId
└─ reviewedAt

+ batches, contacts, audit_logs
```

---

## File Structure

```
/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Dashboard
│   ├── review/                   # Review pages
│   ├── actions.ts                # Server actions
│   └── api/                      # API routes
│       ├── documents/
│       │   ├── upload/           # Document upload
│       │   ├── stats/            # Dashboard stats
│       │   ├── pending-review/   # Review queue
│       │   └── [id]/
│       │       ├── file/         # Serve file
│       │       ├── review-items/ # Get review items
│       │       └── final-results/# Get final data
│       └── review/
│           └── submit/           # Submit review
│
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components
│   ├── upload-with-monitor.tsx   # Upload + monitor
│   ├── document-status-realtime.tsx  # Real-time status
│   ├── review-item-card.tsx      # Review UI
│   └── notification-bell.tsx     # Review notifications
│
├── inngest/                      # Inngest configuration
│   ├── index.ts                  # Inngest client
│   ├── channels.ts               # Realtime channels
│   ├── middleware.ts             # Realtime middleware
│   └── functions/
│       └── process-document.ts   # Main workflow
│
├── lib/                          # Utilities
│   ├── ai/                       # AI functionality
│   │   ├── config.ts             # AI model config
│   │   ├── schemas.ts            # Zod schemas
│   │   ├── text-extraction.ts   # Text extraction
│   │   ├── document-analysis.ts # AI analysis
│   │   └── review-merger.ts     # Merge decisions
│   ├── file-storage.ts           # File system utils
│   ├── document-templates.ts     # Document types
│   └── utils.ts                  # General utils
│
├── db/                           # Database
│   ├── index.ts                  # Drizzle client
│   ├── schema/                   # Table schemas
│   ├── migrations/               # SQL migrations
│   ├── seed.ts                   # Sample data
│   └── local.db                  # SQLite database
│
├── uploads/                      # Uploaded files
├── test-documents/               # Test files
│
└── docs/                         # Documentation
    ├── README.md                 # This file
    └── completed-features/       # Feature docs
```

---

## Development Workflow

### Starting the App

```bash
# Install dependencies
pnpm install

# Set up database
pnpm db:push

# (Optional) Seed sample data
pnpm db:seed

# Start Inngest Dev Server (Terminal 1)
pnpm inngest-dev

# Start Next.js (Terminal 2)
pnpm dev

# View app
open http://localhost:3000
```

### Database Management

```bash
# Push schema changes
pnpm db:push

# Generate migration
pnpm db:generate

# View database in Drizzle Studio
pnpm db:studio

# Seed sample data
pnpm db:seed
```

### Testing

See [TESTING_GUIDE.md](../TESTING_GUIDE.md) for comprehensive testing scenarios.

---

## API Endpoints

### Document Management

```
POST   /api/documents/upload
GET    /api/documents/stats
GET    /api/documents/pending-review
GET    /api/documents/[id]/file
GET    /api/documents/[id]/review-items
GET    /api/documents/[id]/final-results  ← NEW!
```

### Review

```
POST   /api/review/submit
```

### Inngest

```
POST   /api/inngest  (Inngest function handler)
```

---

## Environment Variables

Create `.env.local`:

```bash
# Database
DATABASE_URL="./db/local.db"

# OpenAI (required for AI analysis)
OPENAI_API_KEY="sk-..."

# Inngest (for production)
INNGEST_EVENT_KEY="..."
INNGEST_SIGNING_KEY="..."
```

---

## Next Steps / Roadmap

### Phase 1: Core Completion (Next)
- [ ] Export functionality (CSV, JSON download)
- [ ] Batch export (all documents at once)
- [ ] Simple data viewer (table of extracted data)

### Phase 2: Integration
- [ ] Webhook system (notify on completion)
- [ ] REST API for integrations
- [ ] Basic templates (customize extraction fields)

### Phase 3: Advanced Features
- [ ] Batch processing (upload 100+ docs)
- [ ] Email notifications
- [ ] Approval workflows
- [ ] Contact management
- [ ] Cloud file storage (Vercel Blob / UploadThing)

### Phase 4: Production Ready
- [ ] PostgreSQL migration (from SQLite)
- [ ] Monitoring & analytics
- [ ] Performance optimization
- [ ] Comprehensive testing
- [ ] Deployment guide

See [hitl-document-processor/tasks.md](../hitl-document-processor/tasks.md) for detailed task breakdown.

---

## Troubleshooting

### Common Issues

**1. AI Analysis Fails**
- Check `OPENAI_API_KEY` is set
- Check API quota/rate limits
- System now auto-retries with fallback

**2. Documents Not Processing**
- Ensure Inngest Dev Server is running
- Check Inngest dashboard for errors
- Look for console errors in workflow

**3. Real-time Updates Not Working**
- Verify middleware is configured
- Check browser console for connection errors
- Ensure token generation works

**4. Database Issues**
- Run `pnpm db:push` to sync schema
- Delete `db/local.db` and re-push if corrupted
- Check write permissions on db directory

---

## Contributing

When adding new features:

1. Update relevant files
2. Create documentation in `docs/completed-features/`
3. Update this README index
4. Add to `tasks.md` and mark complete
5. Test thoroughly (see TESTING_GUIDE.md)

---

## Resources

### External Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Inngest Docs](https://inngest.com/docs)
- [AI SDK Docs](https://sdk.vercel.ai/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team)
- [shadcn/ui](https://ui.shadcn.com)

### Project Docs
- [Requirements](../hitl-document-processor/requirements.md)
- [Design](../hitl-document-processor/design.md)
- [Tasks](../hitl-document-processor/tasks.md)

---

## Summary

This is a **production-ready foundation** for HITL document processing with:

✅ Document upload and storage  
✅ AI-powered text extraction  
✅ Intelligent entity recognition  
✅ Confidence-based review flagging  
✅ Real-time processing updates  
✅ Human review interface  
✅ Correction application  
✅ Error recovery & retry logic  
✅ User-friendly UX  

**Ready for:**
- Adding export functionality
- Integrating with business systems
- Deploying to production

**Great for:**
- Invoice processing
- Contract management
- Form digitization
- KYC/onboarding
- Any document → data workflow

---

**Built with ❤️ using Inngest, Next.js, and AI SDK**

