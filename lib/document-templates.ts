/**
 * Document Type Templates
 * 
 * Predefined templates for different document types to guide AI analysis
 */

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  focusAreas: string[];
  expectedEntities: string[];
  analysisGuidance: string;
  icon: string;
}

export const documentTemplates: DocumentTemplate[] = [
  {
    id: "invoice",
    name: "Invoice",
    description: "Business invoice or billing document",
    focusAreas: [
      "Invoice number and date",
      "Vendor and customer information",
      "Line items with amounts",
      "Subtotal, tax, and total amounts",
      "Payment terms and due date",
    ],
    expectedEntities: [
      "invoice_number",
      "date",
      "organization",
      "amount",
      "email",
    ],
    analysisGuidance: `This is an invoice document. Focus on extracting:
- Invoice number (critical for tracking)
- Invoice date and due date
- Vendor name and contact info
- Customer/bill-to information
- All line items with descriptions and amounts
- Subtotal, tax rate, tax amount, and total
- Payment terms (NET 30, etc.)
- Payment instructions

Be precise with amounts and dates. Flag any missing critical information.`,
    icon: "📄",
  },
  {
    id: "contract",
    name: "Contract / Agreement",
    description: "Legal contract or agreement document",
    focusAreas: [
      "Parties involved (names and roles)",
      "Contract dates (start, end, signature)",
      "Key terms and obligations",
      "Payment amounts and schedules",
      "Termination clauses",
    ],
    expectedEntities: [
      "person",
      "organization",
      "date",
      "amount",
      "contract_number",
    ],
    analysisGuidance: `This is a contract or legal agreement. Focus on extracting:
- All parties involved (full legal names)
- Contract effective date and expiration date
- Signature dates
- Key financial terms (amounts, payment schedules)
- Important obligations and responsibilities
- Termination conditions
- Renewal terms

Pay special attention to dates and names. Legal documents require high accuracy.`,
    icon: "📋",
  },
  {
    id: "receipt",
    name: "Receipt",
    description: "Purchase receipt or proof of payment",
    focusAreas: [
      "Merchant name and location",
      "Transaction date and time",
      "Items purchased",
      "Payment amount and method",
      "Receipt/transaction number",
    ],
    expectedEntities: [
      "organization",
      "location",
      "date",
      "amount",
      "invoice_number",
    ],
    analysisGuidance: `This is a receipt or proof of purchase. Focus on extracting:
- Merchant/vendor name
- Store location (address)
- Transaction date and time
- List of items purchased
- Item prices and quantities
- Subtotal, tax, and total amount
- Payment method
- Receipt or transaction number

Be precise with amounts. Look for both printed and handwritten information.`,
    icon: "🧾",
  },
  {
    id: "meeting_notes",
    name: "Meeting Notes",
    description: "Notes from a meeting or discussion",
    focusAreas: [
      "Meeting date and attendees",
      "Discussion topics",
      "Decisions made",
      "Action items and owners",
      "Follow-up dates",
    ],
    expectedEntities: ["person", "date", "organization"],
    analysisGuidance: `These are meeting notes. Focus on extracting:
- Meeting date and location
- List of attendees (names and roles)
- Main discussion topics
- Key decisions made
- Action items with owners
- Deadlines and follow-up dates
- Next meeting date

Identify who is responsible for what. Extract any dates mentioned for follow-ups or deadlines.`,
    icon: "📝",
  },
  {
    id: "letter",
    name: "Letter / Correspondence",
    description: "Business or personal letter",
    focusAreas: [
      "Sender and recipient information",
      "Date",
      "Subject or reference",
      "Key points and requests",
      "Sentiment and tone",
    ],
    expectedEntities: ["person", "organization", "date", "email", "location"],
    analysisGuidance: `This is a letter or correspondence. Focus on extracting:
- Sender information (name, title, organization)
- Recipient information
- Letter date
- Subject or reference line
- Main purpose of the letter
- Key requests or actions needed
- Contact information
- Overall tone and sentiment

Pay attention to the relationship between sender and recipient. Identify any requests or deadlines.`,
    icon: "✉️",
  },
  {
    id: "form",
    name: "Form / Application",
    description: "Filled form or application document",
    focusAreas: [
      "Form type and number",
      "Applicant information",
      "All filled fields",
      "Dates and signatures",
      "Submission status",
    ],
    expectedEntities: ["person", "date", "phone", "email", "location"],
    analysisGuidance: `This is a form or application. Focus on extracting:
- Form name/type and number
- All personal information fields
- Contact details (phone, email, address)
- Dates (birth date, application date, etc.)
- Any numerical identifiers (ID numbers, reference numbers)
- Checkbox or selection values
- Signature and date
- Status (approved, pending, etc.)

Extract all filled fields accurately. Note any missing required information.`,
    icon: "📋",
  },
  {
    id: "report",
    name: "Report / Analysis",
    description: "Business report, analysis, or summary document",
    focusAreas: [
      "Report title and date",
      "Author and department",
      "Key findings and metrics",
      "Recommendations",
      "Data and statistics",
    ],
    expectedEntities: ["person", "organization", "date", "amount"],
    analysisGuidance: `This is a report or analysis document. Focus on extracting:
- Report title and subject
- Report date and period covered
- Author(s) and department
- Executive summary or overview
- Key findings and conclusions
- Important metrics and statistics
- Recommendations or action items
- Data sources

Identify the main insights and any numerical data. Extract recommendations clearly.`,
    icon: "📊",
  },
  {
    id: "general",
    name: "General Document",
    description: "General purpose document analysis",
    focusAreas: [
      "Document type identification",
      "Key entities (people, organizations, dates)",
      "Main topics and themes",
      "Important information",
      "Overall purpose",
    ],
    expectedEntities: ["person", "organization", "date", "amount", "location"],
    analysisGuidance: `Perform a general analysis of this document. Focus on:
- Identifying what type of document this is
- Extracting all important names (people and organizations)
- Finding all dates, amounts, and contact information
- Summarizing the main purpose and content
- Identifying key information that might need verification

Be thorough but focus on information that is likely to be important.`,
    icon: "📄",
  },
];

/**
 * Get template by ID
 */
export function getTemplate(id: string): DocumentTemplate | undefined {
  return documentTemplates.find((t) => t.id === id);
}

/**
 * Get analysis guidance for a template
 */
export function getAnalysisGuidance(templateId?: string): string {
  if (!templateId) {
    return getTemplate("general")!.analysisGuidance;
  }
  
  const template = getTemplate(templateId);
  return template ? template.analysisGuidance : getTemplate("general")!.analysisGuidance;
}

/**
 * Get expected entities for a template
 */
export function getExpectedEntities(templateId?: string): string[] {
  if (!templateId) {
    return getTemplate("general")!.expectedEntities;
  }
  
  const template = getTemplate(templateId);
  return template ? template.expectedEntities : getTemplate("general")!.expectedEntities;
}

/**
 * Get custom analysis prompt based on template and user input
 */
export function getCustomAnalysisPrompt(
  templateId?: string,
  customInstructions?: string
): string {
  const template = getTemplate(templateId || "general")!;
  
  let prompt = template.analysisGuidance;
  
  if (customInstructions) {
    prompt += `\n\nADDITIONAL USER INSTRUCTIONS:\n${customInstructions}`;
  }
  
  return prompt;
}

