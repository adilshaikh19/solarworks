import { and, count, eq, inArray, ne, sql } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { projects } from "../projects/schema";
import { seesAllInvoices } from "./access";
import { invoices, payments } from "./schema";

/** Totals for the cards above the invoice list: billed, collected, still owed, and how many receipts. */
export async function invoiceSummary(actor: Actor) {
  assertCan(actor, "invoices", "read");
  const db = getDb();
  const mineOnly = seesAllInvoices(actor.role)
    ? undefined
    : inArray(invoices.projectId, db.select({ id: projects.id }).from(projects).where(and(eq(projects.tenantId, actor.tenantId), eq(projects.assignedTo, actor.userId))));
  const live = and(eq(invoices.tenantId, actor.tenantId), mineOnly, ne(invoices.status, "draft"), ne(invoices.status, "void"));

  const [totals] = await db
    .select({
      invoiced: sql<number>`coalesce(sum(${invoices.grandTotal}), 0)::float8`,
      collected: sql<number>`coalesce(sum(${invoices.amountPaid}), 0)::float8`,
      outstanding: sql<number>`coalesce(sum(${invoices.balanceDue}), 0)::float8`,
    })
    .from(invoices)
    .where(live);
  const [receipts] = await db
    .select({ n: count() })
    .from(payments)
    .innerJoin(invoices, eq(invoices.id, payments.invoiceId))
    .where(live);
  return { ...totals!, receipts: receipts?.n ?? 0 };
}
