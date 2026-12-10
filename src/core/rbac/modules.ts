import type { Action } from "./roles";

export type ModulePermissionDef = {
  resource: string;
  label: string;
  actions: readonly Action[];
};

/** All modules that can be granted per role or per user in the Access Matrix. */
export const PERMISSION_MODULES: ModulePermissionDef[] = [
  { resource: "leads", label: "Leads", actions: ["read", "create", "update", "delete"] },
  { resource: "customers", label: "Customers", actions: ["read", "create", "update", "delete"] },
  { resource: "surveys", label: "Site Surveys", actions: ["read", "create", "update", "delete"] },
  { resource: "proposals", label: "Proposals", actions: ["read", "create", "update", "delete"] },
  { resource: "projects", label: "Projects & Subsidy/Loan", actions: ["read", "create", "update", "delete"] },
  { resource: "tasks", label: "Tasks", actions: ["read", "create", "update", "delete"] },
  { resource: "installations", label: "Installations", actions: ["read", "create", "update", "delete"] },
  { resource: "boq", label: "BOQ", actions: ["read", "create", "update", "delete"] },
  { resource: "inventory", label: "Inventory", actions: ["read", "create", "update", "delete"] },
  { resource: "purchase_orders", label: "Purchase Orders", actions: ["read", "create", "update", "delete"] },
  { resource: "vendors", label: "Vendors", actions: ["read", "create", "update", "delete"] },
  { resource: "invoices", label: "Invoices", actions: ["read", "create", "update", "delete"] },
  { resource: "payments", label: "Payments & Loans", actions: ["read", "create", "update"] },
  { resource: "service_requests", label: "Service & AMC", actions: ["read", "create", "update", "delete"] },
  { resource: "masters", label: "Masters", actions: ["read", "create", "update", "delete"] },
  { resource: "users", label: "User Management", actions: ["read", "create", "update"] },
  { resource: "analytics", label: "Reports & Analytics", actions: ["read"] },
];

/** Expands wildcard grants (`*` or `resource:*`) into explicit `resource:action` keys for UI checkboxes. */
export function expandGrants(grants: readonly string[]): Set<string> {
  const out = new Set<string>();
  const all = grants.includes("*");
  for (const m of PERMISSION_MODULES) {
    const modAll = all || grants.includes(`${m.resource}:*`);
    for (const a of m.actions) {
      const key = `${m.resource}:${a}`;
      if (modAll || grants.includes(key)) out.add(key);
    }
  }
  return out;
}
