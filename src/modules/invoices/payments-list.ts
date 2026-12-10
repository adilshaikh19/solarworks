import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { listQuerySchema, toPage } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { projects } from "../projects/schema";
import { seesAllInvoices } from "./access";
import { PAYMENT_METHODS } from "./constants";
import { invoices, payments } from "./schema";

export const paymentsListQuerySchema = listQuerySchema.extend({
  method: z.enum(PAYMENT_METHODS).optional(),
  projectId: z.uuid().optional(),
});

/** Every receipt in the company (finance view), newest first, with invoice number, customer and project. */
export async function listAllPayments(actor: Actor, q: z.infer<typeof paymentsListQuerySchema>) {
  assertCan(actor, "payments", "read");
  const db = getDb();
  const scope = seesAllInvoices(actor.role)
    ? undefined
    : inArray(payments.projectId, db.select({ id: projects.id }).from(projects).where(and(eq(projects.tenantId, actor.tenantId), eq(projects.assignedTo, actor.userId))));
  const like = `%${q.search}%`;
  const where = and(
    eq(payments.tenantId, actor.tenantId),
    scope,
    q.projectId ? eq(payments.projectId, q.projectId) : undefined,
    q.method ? eq(payments.method, q.method) : undefined,
    q.search ? or(ilike(payments.reference, like), ilike(invoices.number, like), sql`${invoices.billing}->>'name' ilike ${like}`) : undefined,
  );
  const base = db.select({ n: count() }).from(payments).innerJoin(invoices, eq(invoices.id, payments.invoiceId));
  const [{ n: total } = { n: 0 }] = await base.where(where);
  const rows = await db
    .select({
      id: payments.id, amount: payments.amount, paymentDate: payments.paymentDate, method: payments.method, reference: payments.reference,
      notes: payments.notes, invoiceId: invoices.id, invoiceNumber: invoices.number, customerName: sql<string>`${invoices.billing}->>'name'`,
      projectId: payments.projectId, projectName: projects.name,
    })
    .from(payments)
    .innerJoin(invoices, eq(invoices.id, payments.invoiceId))
    .innerJoin(projects, eq(projects.id, payments.projectId))
    .where(where)
    .orderBy(desc(payments.paymentDate), desc(payments.createdAt))
    .limit(q.pageSize)
    .offset((q.page - 1) * q.pageSize);
  return toPage(rows, total, q);
}
