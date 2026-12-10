export const LEAD_STATUSES = [
  "new", "contacted", "site-visit", "proposal", "negotiation", "won", "lost", "archived",
] as const;
export const LEAD_PRIORITIES = ["low", "medium", "high"] as const;
export const LEAD_SOURCES = ["manual", "website", "whatsapp", "facebook", "google", "referral", "event"] as const;
export const PROPERTY_TYPES = ["residential", "commercial", "industrial", "agricultural"] as const;
export const GRID_TYPES = ["on_grid", "off_grid", "hybrid"] as const;
export const ROOF_TYPES = ["rcc", "tin_shed", "elevated", "ground_mount"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
