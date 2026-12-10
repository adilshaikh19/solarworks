import { and, count, desc, eq, ilike, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { nextNumber } from "@/core/db/counters";
import { toPage } from "@/core/crud/pagination";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { customers } from "../customers/schema";
import { projects } from "../projects/schema";
import { projectsService } from "../projects/service";
import { findInvoice, mine, seesAllInvoices } from "./access";
import { invoiceTotals, shownStatus } from "./calc";
import { invoices, type BillingSnapshot } from "./schema";
import type { CreateInvoiceInput, InvoicesListQuery, UpdateInvoiceInput } from "./validators";

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
const log = (actor: Actor, projectId: string, body: string) =>
  activityService.log(actor, { entityType: "project", entityId: projectId, kind: "updated", body });

async function billingOf(tenantId: string, customerId: string): Promise<BillingSnapshot> {
  const [c] = await getDb().select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId)));
  return { name: c?.name ?? "", email: c?.email ?? "", phone: c?.phone ?? "", address: c?.address ?? "", city: c?.city ?? "", state: c?.state ?? "", gstin: "" };
}

const withShown = <T extends { status: string; dueDate: string; grandTotal: number; amountPaid: number }>(row: T) => ({ ...row, status: shownStatus(row) });

/** Filter for the status the UI shows (overdue is derived, not stored). */
function statusFilter(status?: string): SQL | undefined {
  if (!status) return undefined;
  if (status !== "overdue") return eq(invoices.status, status as never);
  return and(inArray(invoices.status, ["issued", "partially_paid"]), lt(invoices.dueDate, today()));
}

export const invoicesService = {
  async list(actor: Actor, q: InvoicesListQuery) {
    assertCan(actor, "invoices", "read");
    const scope = seesAllInvoices(actor.role)
      ? undefined
      : inArray(invoices.projectId, getDb().select({ id: projects.id }).from(projects).where(and(eq(projects.tenantId, actor.tenantId), eq(projects.assignedTo, actor.userId))));
    const where = and(
      eq(invoices.tenantId, actor.tenantId),
      scope,
      statusFilter(q.status),
      q.type ? eq(invoices.type, q.type) : undefined,
      q.projectId ? eq(invoices.projectId, q.projectId) : undefined,
      q.customerId ? eq(invoices.customerId, q.customerId) : undefined,
      q.search ? or(ilike(invoices.number, `%${q.search}%`), sql`${invoices.billing}->>'name' ilike ${`%${q.search}%`}`) : undefined,
    );
    const db = getDb();
    const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(invoices).where(where);
    const rows = await db
      .select({ invoice: invoices, projectName: projects.name })
      .from(invoices)
      .innerJoin(projects, eq(projects.id, invoices.projectId))
      .where(where)
      .orderBy(desc(invoices.createdAt))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize);
    return toPage(rows.map((r) => ({ ...withShown(r.invoice), projectName: r.projectName })), total, q);
  },

  async get(actor: Actor, id: string) {
    const row = await findInvoice(actor, id);
    const [project] = await getDb().select({ name: projects.name }).from(projects).where(eq(projects.id, row.projectId));
    return { ...withShown(row), projectName: project?.name ?? null };
  },

  async create(actor: Actor, input: CreateInvoiceInput) {
    assertCan(actor, "invoices", "create");
    const project = await projectsService.find(actor, input.projectId);
    const billing = { ...(await billingOf(actor.tenantId, project.customerId)), taxMode: input.taxMode };
    const { items, ...totals } = invoiceTotals(input.items);
    const issueDate = input.issueDate ?? today();

    return getDb().transaction(async (tx) => {
      const number = `INV-${new Date().getFullYear()}-${String(await nextNumber(tx, actor.tenantId, `invoice:${new Date().getFullYear()}`)).padStart(5, "0")}`;
      const [row] = await tx
        .insert(invoices)
        .values({
          tenantId: actor.tenantId, number, projectId: project.id, customerId: project.customerId, type: input.type,
          issueDate, dueDate: input.dueDate ?? plusDays(issueDate, 7), items, ...totals, balanceDue: totals.grandTotal,
          billing, notes: input.notes, createdBy: actor.userId,
        })
        .returning();
      await activityService.log(actor, { entityType: "project", entityId: project.id, kind: "created", body: `Invoice ${number} drafted` }, tx);
      return withShown(row!);
    });
  },

  async update(actor: Actor, id: string, input: UpdateInvoiceInput) {
    assertCan(actor, "invoices", "update");
    const row = await findInvoice(actor, id);
    const { notes, taxMode, ...structure } = input;
    if (row.status !== "draft" && (taxMode !== undefined || Object.values(structure).some((v) => v !== undefined))) {
      throw errors.badRequest("Only draft invoices can change their lines, dates or type. Void it and create a new one.");
    }
    const totals = input.items ? invoiceTotals(input.items) : undefined;
    const [updated] = await getDb()
      .update(invoices)
      .set({
        ...structure, notes, items: undefined,
        ...(taxMode && { billing: { ...row.billing, taxMode } }),
        ...(totals && { ...totals, balanceDue: Math.max(0, totals.grandTotal - row.amountPaid) }),
      })
      .where(mine(actor, id))
      .returning();
    await log(actor, row.projectId, `Invoice ${row.number} updated`);
    return withShown(updated!);
  },

  async issue(actor: Actor, id: string) {
    assertCan(actor, "invoices", "update");
    const row = await findInvoice(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft invoices can be issued");
    const [updated] = await getDb()
      .update(invoices)
      .set({ status: "issued", issuedAt: new Date(), billing: await billingOf(actor.tenantId, row.customerId) })
      .where(mine(actor, id))
      .returning();
    await log(actor, row.projectId, `Invoice ${row.number} issued`);
    return withShown(updated!);
  },

  async void(actor: Actor, id: string) {
    assertCan(actor, "invoices", "update");
    const row = await findInvoice(actor, id);
    if (row.status === "void") return withShown(row);
    if (row.amountPaid > 0) throw errors.badRequest("This invoice has payments recorded and cannot be voided");
    const [updated] = await getDb().update(invoices).set({ status: "void", voidedAt: new Date() }).where(mine(actor, id)).returning();
    await log(actor, row.projectId, `Invoice ${row.number} voided`);
    return withShown(updated!);
  },

  /** Drafts only: anything issued is voided instead, so numbers are never reused. */
  async remove(actor: Actor, id: string) {
    assertCan(actor, "invoices", "delete");
    const row = await findInvoice(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft invoices can be deleted. Void issued invoices instead.");
    await getDb().delete(invoices).where(mine(actor, id));
    return { id };
  },
};

