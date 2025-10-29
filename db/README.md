# Database Setup

This directory contains the database schema and migrations for the HITL Document Processor application.

## Setup

1. **SQLite Database** - No installation required! 
   
   The database is a simple file-based SQLite database, which will be created automatically when you run migrations.

2. **Set up environment variables** (Optional)
   
   Copy `.env.local.example` to `.env.local` and optionally set a custom database path:
   ```
   DATABASE_URL=./db/local.db
   ```
   
   If not set, it defaults to `./db/local.db`

3. **Generate and run migrations**
   ```bash
   pnpm db:generate  # Generate migration files from schema
   pnpm db:migrate   # Run migrations
   ```

   Or for quick development iteration:
   ```bash
   pnpm db:push      # Push schema changes directly (skips migrations)
   ```

4. **Open Drizzle Studio (Database GUI)**
   ```bash
   pnpm db:studio
   ```

## Schema Overview

### Tables

- **documents** - Stores uploaded document metadata
- **processing_results** - AI analysis results and extracted text
- **review_items** - Items flagged for human review with low confidence scores
- **contacts** - Contact list for notifications
- **batches** - Batch processing tracking
- **audit_logs** - Comprehensive audit trail for compliance

### Relationships

- `processing_results.documentId` → `documents.id` (CASCADE DELETE)
- `review_items.documentId` → `documents.id` (CASCADE DELETE)
- `documents.batchId` → `batches.id` (soft reference)

## Scripts

- `pnpm db:generate` - Generate migration files from schema changes
- `pnpm db:migrate` - Apply pending migrations to database
- `pnpm db:push` - Push schema changes directly (development only)
- `pnpm db:studio` - Open Drizzle Studio web interface

## Development Workflow

1. Make changes to schema files in `db/schema/`
2. Run `pnpm db:generate` to create migration
3. Review the generated migration in `db/migrations/`
4. Run `pnpm db:migrate` to apply migration
5. Commit both schema and migration files

For rapid iteration during development, you can use `pnpm db:push` instead of steps 2-4.

