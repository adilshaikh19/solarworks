import { and, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor, Role } from "@/core/rbac/roles";
import { assertParent } from "../contacts/parent-access";
import { invoices } from "./schema";

/** Roles that see every invoice; everyone else only those of projects assigned to them. */
export const seesAllInvoices = (role: Role) => role === "admin" || role === "sales_manager";

/** The invoice, if it exists in the actor's tenant and its project is visible to them. */
export async function findInvoice(actor: Actor, id: string) {
  assertCan(actor, "invoices", "read");
  const [row] = await getDb().select().from(invoices).where(and(eq(invoices.tenantId, actor.tenantId), eq(invoices.id, id)));
  if (!row) throw errors.notFound("Invoice not found");
  if (!seesAllInvoices(actor.role)) await assertParent(actor, { entityType: "project", entityId: row.projectId });
  return row;
}

export const mine = (actor: Actor, id: string) => and(eq(invoices.tenantId, actor.tenantId), eq(invoices.id, id));
