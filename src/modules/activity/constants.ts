export const ENTITY_TYPES = ["lead", "customer", "project", "survey"] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

/** System events plus the communications a user logs by hand. */
export const ACTIVITY_KINDS = [
  "created", "updated", "status_changed", "assigned", "archived", "converted",
  "note", "call", "email", "whatsapp", "meeting",
] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];
