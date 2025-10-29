# AI Schema Validation Fix

## Problem

AI analysis was failing with schema validation errors:
```
Error: Failed to analyze document: No object generated: response did not match schema
```

This happened because:
1. AI was generating entity types not in our Zod schema enum
2. Complex prompts or custom instructions increased failure rate
3. Workflow would crash completely when AI failed
4. No fallback mechanism existed

## Root Cause

The AI SDK's `generateObject` with Zod schema validation was too strict. The AI would sometimes generate:
- Invalid entity types (e.g., "company" instead of "organization")
- Extra fields not in the schema
- Slightly different formats than expected

When the response didn't exactly match the Zod schema, it would throw an error and crash the entire workflow.

## Solution

### 1. Three-Tier Fallback System

**Tier 1: Try with user's custom instructions**
```typescript
try {
  return await analyzeDocument(text, filename, documentType, customInstructions);
} catch (firstError) {
  // Proceed to Tier 2
}
```

**Tier 2: Retry with simple general template**
```typescript
try {
  return await analyzeDocument(text, filename, "general", undefined);
} catch (secondError) {
  // Proceed to Tier 3
}
```

**Tier 3: Return minimal fallback result**
```typescript
return {
  analysis: {
    entities: [],
    classification: { type: "other", confidence: 0.1, ... },
    sentiment: { sentiment: "neutral", score: 0, confidence: 0.1 },
    summary: "AI analysis failed, manual review required",
    overallConfidence: 0.1,
  },
  needsReview: true,
  reviewItems: [{
    type: "classification",
    reason: "AI analysis failed - manual classification required",
    explanation: "The AI encountered errors. Please manually review.",
    ...
  }],
};
```

### 2. Invalid Entity Type Filtering

**Before:**
- AI generates entity with type "company"
- Schema expects only: "person" | "organization" | ...
- Validation fails, throws error

**After:**
```typescript
const validEntityTypes = [
  "person", "organization", "location", "date", "amount",
  "email", "phone", "invoice_number", "contract_number", "other"
];

const analysis = {
  ...rawAnalysis,
  entities: rawAnalysis.entities.filter((entity) => {
    if (!validEntityTypes.includes(entity.type)) {
      console.warn(`Filtering out invalid entity type: ${entity.type}`);
      return false; // Remove invalid entity
    }
    return true;
  }),
};
```

Now invalid entities are filtered out instead of causing complete failure.

### 3. Clearer AI Prompt

Added explicit entity type restrictions to the AI prompt:

```
IMPORTANT: Only use these entity types: person, organization, location, 
date, amount, email, phone, invoice_number, contract_number, or other
```

This reduces the chance of AI generating invalid types in the first place.

### 4. Better Error Notifications

Users now see clear feedback at each stage:

**Tier 1 Failure:**
```
🟡 Toast: "Processing Issue (Retrying)"
   Description: "AI analysis failed - Retrying..."
```

**Tier 2 Failure:**
```
🔴 Toast: "Processing Error"
   Description: "AI analysis failed, using basic fallback"
```

**Tier 3 (Fallback):**
Document completes with review item explaining the issue.

## Result Flow

### Success Case (Most Common):
```
Upload → AI Analysis (Tier 1) → ✅ Success → Continue Processing
```

### Retry Case (Occasional):
```
Upload → AI Analysis (Tier 1) → ❌ Schema Error
       → 🟡 "Retrying..." notification
       → AI Analysis (Tier 2 - Simple) → ✅ Success → Continue
```

### Fallback Case (Rare):
```
Upload → AI Analysis (Tier 1) → ❌ Schema Error
       → AI Analysis (Tier 2) → ❌ Schema Error
       → 🔴 "Using fallback" notification
       → Minimal Result (manual review required) → ✅ Continue
```

## User Experience

### Before Fix:
```
Upload → AI fails → ❌ Workflow crashes
                   → 🔴 Document stuck in "analyzing"
                   → ❌ No feedback to user
                   → ❌ Have to delete and re-upload
```

### After Fix:
```
Upload → AI fails → 🟡 "Retrying..." toast
       → AI retry → ✅ Usually succeeds
       
OR if retry fails:

Upload → AI fails twice → 🔴 "Using fallback" toast
       → ✅ Document completes
       → 📋 Review item: "Manual classification required"
       → ✅ User can still review and correct
```

## Technical Details

### Fallback Result Structure:
```typescript
{
  analysis: {
    entities: [], // Empty - no entities extracted
    classification: {
      type: "other",
      confidence: 0.1,
      categories: [],
      reasoning: "AI analysis failed, requires manual classification"
    },
    sentiment: {
      sentiment: "neutral",
      score: 0,
      confidence: 0.1,
      reasoning: "AI analysis failed"
    },
    summary: "Document uploaded successfully but AI analysis encountered errors. Manual review required.",
    keyPoints: ["AI analysis failed", "Manual review required"],
    overallConfidence: 0.1 // Very low, triggers review
  },
  needsReview: true, // Always requires review
  reviewItems: [{
    id: "manual-review-required",
    type: "classification",
    confidenceScore: 0.1,
    reason: "AI analysis failed - manual classification required",
    explanation: "The AI analysis encountered technical errors...",
    whatToLookFor: "Review the entire document and determine its type...",
    suggestedAction: "Manually classify and extract information...",
  }]
}
```

### Entity Filtering Logic:
```typescript
// Before filtering (may have invalid types)
rawAnalysis.entities = [
  { type: "person", value: "John" },
  { type: "company", value: "Acme" }, // ❌ Invalid!
  { type: "date", value: "Jan 1" }
]

// After filtering (only valid types)
analysis.entities = [
  { type: "person", value: "John" },
  // "company" removed
  { type: "date", value: "Jan 1" }
]

// Console warning logged:
// "Filtering out invalid entity type: company. 
//  Valid types are: person, organization, ..."
```

## Benefits

### 1. No More Complete Failures
- Workflow ALWAYS completes now
- Documents never get stuck
- Users always get results (even if basic)

### 2. Better Success Rate
- Three attempts instead of one
- Simpler prompts more likely to succeed
- Invalid entities filtered out gracefully

### 3. User Awareness
- Toast notifications at each stage
- Clear explanation of what's happening
- Error status visible in UI

### 4. Debuggability
- Console warnings for invalid entity types
- Error messages logged at each tier
- Can see which tier succeeded/failed

### 5. Graceful Degradation
- Full AI analysis (best)
- → Simple AI analysis (good)
- → Manual classification (acceptable)
- vs. Complete failure (unacceptable)

## Monitoring

### Console Logs to Watch:

**Success:**
```
Analysis complete: 5 entities extracted, confidence: 85.2%
```

**Filtered Entities:**
```
Filtering out invalid entity type: company. Valid types are: person, organization, ...
Analysis complete: 4 entities extracted, confidence: 82.1%
```

**Retry:**
```
AI analysis error (first attempt): No object generated
Retrying AI analysis with simpler prompt...
Analysis complete: 3 entities extracted, confidence: 75.0%
```

**Fallback:**
```
AI analysis error (first attempt): No object generated
Retrying AI analysis with simpler prompt...
AI analysis error (second attempt): No object generated
All AI analysis attempts failed, using fallback...
```

## Files Changed

1. `inngest/functions/process-document.ts` - Three-tier fallback logic
2. `lib/ai/document-analysis.ts` - Entity filtering & better prompts
3. `AI_SCHEMA_FIX.md` - This documentation

## Summary

Transformed a brittle AI system that crashed on schema mismatches into a resilient system with:

- ✅ **Three-tier fallback**: Try → Retry → Fallback
- ✅ **Entity filtering**: Remove invalid types before validation
- ✅ **Clear prompts**: Tell AI exactly which types to use
- ✅ **User feedback**: Toast notifications at each stage
- ✅ **No failures**: Workflow always completes
- ✅ **Graceful degradation**: From full AI to manual review
- ✅ **Better debugging**: Console logs and error tracking

Documents now ALWAYS complete processing, even when AI has issues! 🎉

