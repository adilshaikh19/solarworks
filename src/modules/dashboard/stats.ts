import { and, asc, count, eq, gte, inArray, lt, lte, ne, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { can } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { inventoryItems } from "../inventory/schema";
import { invoices, payments } from "../invoices/schema";
import { seesAllInvoices } from "../invoices/access";
import { leads } from "../leads/schema";
import { projects } from "../projects/schema";
import { serviceRequests } from "../service-requests/schema";
import { tasks } from "../tasks/schema";

const db = () => getDb();
const today = () => new Date().toISOString().slice(0, 10);
const num = (n: number | undefined) => Number(n ?? 0);
const monthKey = (d: Date) => d.toISOString().slice(0, 7);

/** Last `n` calendar months, oldest first, e.g. ["2026-07", ..., "2026-12"]. */
export function lastMonths(n: number, now = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (n - 1 - i), 1))));
}

type Mine = (column: Parameters<typeof eq>[0]) => SQL | undefined;

async function leadsSection(actor: Actor, mine: Mine) {
  const where = and(eq(leads.tenantId, actor.tenantId), eq(leads.isConverted, false), ne(leads.status, "archived"), mine(leads.assignedTo));
  const rows = await db().select({ status: leads.status, n: count(), value: sql<number>`coalesce(sum(${leads.estimatedValue}), 0)::float8` }).from(leads).where(where).groupBy(leads.status);
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  const [fresh] = await db().select({ n: count() }).from(leads).where(and(where, gte(leads.createdAt, monthStart)));
  return {
    byStatus: rows.map((r) => ({ status: r.status, count: r.n, value: num(r.value) })),
    open: rows.filter((r) => r.status !== "won" && r.status !== "lost").reduce((s, r) => s + r.n, 0),
    pipelineValue: rows.filter((r) => r.status !== "won" && r.status !== "lost").reduce((s, r) => s + num(r.value), 0),
    newThisMonth: fresh?.n ?? 0,
  };
}

async function projectsSection(actor: Actor, mine: Mine) {
  const where = and(eq(projects.tenantId, actor.tenantId), ne(projects.status, "archived"), mine(projects.assignedTo));
  const rows = await db().select({ status: projects.status, n: count() }).from(projects).where(where).groupBy(projects.status);
  const recent = await db()
    .select({ id: projects.id, name: projects.name, status: projects.status, systemSize: projects.systemSize, contractValue: projects.contractValue })
    .from(projects).where(and(where, ne(projects.status, "completed"))).orderBy(sql`${projects.createdAt} desc`).limit(6);
  return { byStatus: rows.map((r) => ({ status: r.status, count: r.n })), active: rows.filter((r) => r.status !== "completed" && r.status !== "on_hold").reduce((s, r) => s + r.n, 0), recent };
}

async function moneySection(actor: Actor) {
  const billable = and(eq(invoices.tenantId, actor.tenantId), inArray(invoices.status, ["issued", "partially_paid", "paid"]));
  const scope = seesAllInvoices(actor.role)
    ? undefined
    : inArray(invoices.projectId, db().select({ id: projects.id }).from(projects).where(and(eq(projects.tenantId, actor.tenantId), eq(projects.assignedTo, actor.userId))));
  const where = and(billable, scope);
  const [t] = await db().select({
    invoiced: sql<number>`coalesce(sum(${invoices.grandTotal}), 0)::float8`,
    collected: sql<number>`coalesce(sum(${invoices.amountPaid}), 0)::float8`,
    outstanding: sql<number>`coalesce(sum(${invoices.balanceDue}), 0)::float8`,
  }).from(invoices).where(where);
  const [overdue] = await db().select({ n: count(), amount: sql<number>`coalesce(sum(${invoices.balanceDue}), 0)::float8` })
    .from(invoices).where(and(where, inArray(invoices.status, ["issued", "partially_paid"]), lt(invoices.dueDate, today())));

  const months = lastMonths(6);
  const since = new Date(`${months[0]}-01T00:00:00Z`);
  const paid = await db().select({ month: sql<string>`to_char(${payments.paymentDate}, 'YYYY-MM')`, total: sql<number>`sum(${payments.amount})::float8` })
    .from(payments).innerJoin(invoices, eq(invoices.id, payments.invoiceId))
    .where(and(where, eq(payments.tenantId, actor.tenantId), gte(payments.paymentDate, since.toISOString().slice(0, 10))))
    .groupBy(sql`1`).orderBy(asc(sql`1`));
  const byMonth = new Map(paid.map((p) => [p.month, num(p.total)]));
  return {
    invoiced: num(t?.invoiced), collected: num(t?.collected), outstanding: num(t?.outstanding),
    overdueCount: overdue?.n ?? 0, overdueAmount: num(overdue?.amount),
    collectedByMonth: months.map((m) => ({ month: m, total: byMonth.get(m) ?? 0 })),
  };
}

async function stockSection(actor: Actor) {
  const [s] = await db().select({
    items: count(),
    low: sql<number>`count(*) filter (where ${inventoryItems.reorderLevel} > 0 and ${inventoryItems.currentStock} <= ${inventoryItems.reorderLevel})::int`,
  }).from(inventoryItems).where(and(eq(inventoryItems.tenantId, actor.tenantId), eq(inventoryItems.status, "active")));
  const lowItems = await db().select({ id: inventoryItems.id, name: inventoryItems.name, stock: inventoryItems.currentStock, reorder: inventoryItems.reorderLevel, unit: inventoryItems.unit })
    .from(inventoryItems)
    .where(and(eq(inventoryItems.tenantId, actor.tenantId), eq(inventoryItems.status, "active"), sql`${inventoryItems.reorderLevel} > 0`, lte(inventoryItems.currentStock, inventoryItems.reorderLevel)))
    .limit(5);
  return { items: s?.items ?? 0, low: s?.low ?? 0, lowItems };
}

async function workSection(actor: Actor, canSeeTasks: boolean, canSeeService: boolean) {
  const out: { tasks?: unknown; service?: unknown } = {};
  if (canSeeTasks) {
    // Always "my" tasks: a dashboard is a personal to-do view.
    const mineOpen = and(eq(tasks.tenantId, actor.tenantId), eq(tasks.assignedTo, actor.userId), inArray(tasks.status, ["todo", "in_progress", "blocked"]));
    const [o] = await db().select({ n: count(), overdue: sql<number>`count(*) filter (where ${tasks.dueDate} < ${today()})::int` }).from(tasks).where(mineOpen);
    const upcoming = await db().select({ id: tasks.id, title: tasks.title, priority: tasks.priority, status: tasks.status, dueDate: tasks.dueDate })
      .from(tasks).where(mineOpen).orderBy(sql`${tasks.dueDate} asc nulls last`).limit(6);
    out.tasks = { open: o?.n ?? 0, overdue: o?.overdue ?? 0, upcoming };
  }
  if (canSeeService) {
    const open = and(eq(serviceRequests.tenantId, actor.tenantId), inArray(serviceRequests.status, ["open", "scheduled", "in_progress"]));
    const own = ["admin", "sales_manager", "engineer", "supervisor"].includes(actor.role) ? undefined : eq(serviceRequests.assignedTo, actor.userId);
    const [s] = await db().select({ n: count(), urgent: sql<number>`count(*) filter (where ${serviceRequests.priority} in ('high','urgent'))::int` }).from(serviceRequests).where(and(open, own));
    out.service = { open: s?.n ?? 0, urgent: s?.urgent ?? 0 };
  }
  return out;
}

/** Everything the home dashboard shows. A section is left out when the role may not read that resource. */
export async function dashboardStats(actor: Actor) {
  const ok = (resource: string) => can(actor, resource, "read");
  const leadsAll = actor.role === "admin" || actor.role === "sales_manager";
  const projectsAll = actor.role !== "sales_executive" && actor.role !== "customer";
  const own = (all: boolean): Mine => (column) => (all ? undefined : eq(column, actor.userId));

  const [leadsS, projectsS, money, stock, work] = await Promise.all([
    ok("leads") ? leadsSection(actor, own(leadsAll)) : undefined,
    ok("projects") ? projectsSection(actor, own(projectsAll)) : undefined,
    ok("invoices") ? moneySection(actor) : undefined,
    ok("inventory") ? stockSection(actor) : undefined,
    workSection(actor, ok("tasks"), ok("service_requests")),
  ]);
  return { leads: leadsS, projects: projectsS, money, stock, ...work };
}
