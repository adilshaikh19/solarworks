export const SURVEY_STATUSES = ["scheduled", "in-progress", "completed", "cancelled"] as const;
export const FEASIBILITY_STATUSES = ["pending", "feasible", "modifications_needed", "not_feasible"] as const;
export const ROOF_TYPES = ["flat", "sloped", "metal", "tile", "other"] as const;
export const WORK_KINDS = ["surveys"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];
