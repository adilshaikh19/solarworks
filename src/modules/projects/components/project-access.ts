import type { Action } from "@/core/rbac/roles";

type Access = { read: boolean; create: boolean; update: boolean };

/** Which extra project tabs a role gets; computed on the server, passed to the client page. */
export function projectTabAccess(may: (action: Action, on: string) => boolean) {
  const of = (resource: string): Access => ({ read: may("read", resource), create: may("create", resource), update: may("update", resource) });
  return { invoices: of("invoices"), tasks: of("tasks"), service: of("service_requests"), installations: of("installations"), purchaseOrders: of("purchase_orders"), boq: of("boq"), inventory: of("inventory") };
}

export type ProjectTabAccess = ReturnType<typeof projectTabAccess>;
