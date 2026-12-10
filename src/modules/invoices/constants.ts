export const INVOICE_TYPES = [
  "advance", "milestone", "progress", "deposit", "design", "permitting",
  "procurement", "installation", "completion", "maintenance", "warranty",
] as const;

/** Stored statuses. "overdue" is never stored: it is derived from the due date. */
export const INVOICE_STATUSES = ["draft", "issued", "partially_paid", "paid", "void"] as const;
export const SHOWN_STATUSES = [...INVOICE_STATUSES, "overdue"] as const;

export const PAYMENT_METHODS = ["cash", "check", "bank_transfer", "upi", "credit_card", "financing", "rebate"] as const;
