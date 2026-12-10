export const BOQ_STATUSES = ["draft", "review", "approved", "issued"] as const;
/** Allowed next steps. Approved lists are frozen: change them by making a revision. */
export const NEXT_STATUS = { draft: "review", review: "approved", approved: "issued" } as const;
