import type { BuiltinRole } from "./roles";

/**
 * Built-in role → grants. Format: "resource:action", "resource:*", or "*".
 * Tenants can override any role or create custom roles via `custom_roles`.
 */
export const GRANTS: Record<BuiltinRole, readonly string[]> = {
  admin: ["*"],
  sales_manager: [
    "leads:*", "customers:*", "proposals:*", "projects:*", "tasks:*", "communications:*",
    "invoices:*", "payments:*", "surveys:*", "boq:read",
    "inventory:read", "vendors:read", "purchase_orders:read", "installations:read",
    "service_requests:*", "users:read", "analytics:read", "masters:read", "masters:create",
  ],
  sales_executive: [
    "leads:*", "customers:read", "customers:create", "customers:update", "proposals:*",
    "projects:read", "tasks:*", "communications:*", "invoices:read", "payments:read",
    "surveys:read", "surveys:create", "surveys:update", "masters:read", "masters:create",
  ],
  engineer: [
    "projects:read", "projects:update", "surveys:*", "boq:*", "inventory:read",
    "vendors:read", "purchase_orders:*", "installations:read", "tasks:*", "leads:read",
    "customers:read", "proposals:read", "service_requests:*", "masters:read", "masters:create",
  ],
  installer: [
    "projects:read", "installations:read", "installations:update", "tasks:read",
    "tasks:update", "inventory:read", "service_requests:read", "service_requests:update", "masters:read",
  ],
  supervisor: [
    "projects:read", "installations:*", "tasks:*", "inventory:read", "service_requests:*",
    "surveys:read", "customers:read", "masters:read", "masters:create",
  ],
  customer: ["projects:read", "invoices:read", "payments:read", "service_requests:create", "service_requests:read"],
};
