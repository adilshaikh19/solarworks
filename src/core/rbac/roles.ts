export const ROLES = [
  "admin",
  "sales_manager",
  "sales_executive",
  "engineer",
  "installer",
  "supervisor",
  "customer",
] as const;

export type BuiltinRole = (typeof ROLES)[number];
export type Role = string;

export const ACTIONS = ["read", "create", "update", "delete"] as const;
export type Action = (typeof ACTIONS)[number];

/** Who is performing an operation. Passed explicitly to every service call (web, API, MCP). */
export type Actor = {
  userId: string;
  tenantId: string;
  role: Role;
  isSuperAdmin?: boolean;
  grants?: readonly string[];
};
