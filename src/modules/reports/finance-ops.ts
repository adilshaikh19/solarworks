import { and, asc, count, desc, eq, gte, inArray, lt, ne, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { lastMonths } from "../dashboard/stats";
import { inventoryItems } from "../inventory/schema";
import { invoices, payments } from "../invoices/schema";
import { projectAdmin } from "../project-admin/schema";
import { projects } from "../projects/schema";
import { purchaseOrders } from "../purchase-orders/schema";
import { serviceRequests } from "../service-requests/schema";
import { vendors } from "../vendors/schema";
import type { FinanceReport, InventoryReport, ServiceReport, SubsidyLoanReport } from "./types";

const db = () => getDb();
const num = (v: unknown) => Number(v ?? 0);
const today = () => new Date().toISOString().slice(0, 10);
const dateFilter = (col: Parameters<typeof gte>[0], since: Date | null): SQL | undefined => (since ? gte(col, since) : undefined);

export async function queryFinanceReport(tenantId: string, since: Date | null): Promise<FinanceReport> {
  const invWhere = and(eq(invoices.tenantId, tenantId), ne(invoices.status, "void"), dateFilter(invoices.createdAt, since));
  const billable = and(invWhere, inArray(invoices.status, ["issued", "partially_paid", "paid"]));
  const paySince = since ? since.toISOString().slice(0, 10) : null;
  const payWhere = and(eq(payments.tenantId, tenantId), paySince ? gte(payments.paymentDate, paySince) : undefined);
  const poWhere = and(eq(purchaseOrders.tenantId, tenantId), ne(purchaseOrders.status, "cancelled"), dateFilter(purchaseOrders.createdAt, since));

  const [[totals], [overdue], invStatus, payMethods, [poTotals]] = await Promise.all([
    db().select({
      invoiced: sql<number>`coalesce(sum(${invoices.grandTotal}), 0)::float8`,
      collected: sql<number>`coalesce(sum(${invoices.amountPaid}), 0)::float8`,
      outstanding: sql<number>`coalesce(sum(${invoices.balanceDue}), 0)::float8`,
    }).from(invoices).where(billable),
    db().select({ n: count(), amount: sql<number>`coalesce(sum(${invoices.balanceDue}), 0)::float8` })
      .from(invoices).where(and(billable, inArray(invoices.status, ["issued", "partially_paid"]), lt(invoices.dueDate, today()))),
    db().select({ status: invoices.status, n: count(), value: sql<number>`coalesce(sum(${invoices.grandTotal}), 0)::float8` }).from(invoices).where(invWhere).groupBy(invoices.status),
    db().select({ method: payments.method, n: count(), value: sql<number>`coalesce(sum(${payments.amount}), 0)::float8` }).from(payments).where(payWhere).groupBy(payments.method),
    db().select({ n: count(), spend: sql<number>`coalesce(sum(${purchaseOrders.grandTotal}), 0)::float8` }).from(purchaseOrders).where(poWhere),
  ]);

  const months = lastMonths(6);
  const monthlyRows = await db().select({
    month: sql<string>`to_char(${payments.paymentDate}, 'YYYY-MM')`,
    total: sql<number>`coalesce(sum(${payments.amount}), 0)::float8`,
  }).from(payments).where(and(eq(payments.tenantId, tenantId), gte(payments.paymentDate, `${months[0]}-01`))).groupBy(sql`1`).orderBy(asc(sql`1`));
  const byMonth = new Map(monthlyRows.map((m) => [m.month, num(m.total)]));

  return {
    invoiced: num(totals?.invoiced),
    collected: num(totals?.collected),
    outstanding: num(totals?.outstanding),
    overdueCount: overdue?.n ?? 0,
    overdueAmount: num(overdue?.amount),
    poCount: poTotals?.n ?? 0,
    poSpend: num(poTotals?.spend),
    invoicesByStatus: invStatus.map((r) => ({ label: r.status, count: r.n, value: num(r.value) })),
    paymentsByMethod: payMethods.map((r) => ({ label: r.method, count: r.n, value: num(r.value) })),
    monthlyCollections: months.map((m) => ({ month: m, collected: byMonth.get(m) ?? 0 })),
  };
}

export async function querySubsidyLoanReport(tenantId: string): Promise<SubsidyLoanReport> {
  const rows = await db()
    .select({ projectId: projects.id, projectName: projects.name, subsidy: projectAdmin.subsidy, loan: projectAdmin.loan })
    .from(projectAdmin)
    .innerJoin(projects, eq(projects.id, projectAdmin.projectId))
    .where(and(eq(projectAdmin.tenantId, tenantId), ne(projects.status, "archived")));

  const subMap = new Map<string, { count: number; value: number }>();
  const loanMap = new Map<string, { count: number; value: number }>();
  let subsidyEligible = 0, subsidyDisbursedCount = 0, subsidyExpected = 0, subsidyReceived = 0;
  let loanCases = 0, loanSanctionedCount = 0, loanAppliedAmount = 0, loanDisbursedAmount = 0;

  const cases = rows.map((r) => {
    const s = r.subsidy;
    const l = r.loan;
    if (s?.applicable) {
      subsidyEligible++;
      const st = s.status || "Pending";
      if (st.toLowerCase().includes("disburs")) subsidyDisbursedCount++;
      subsidyExpected += num(s.expectedAmount);
      subsidyReceived += num(s.receivedAmount);
      const prev = subMap.get(st) ?? { count: 0, value: 0 };
      subMap.set(st, { count: prev.count + 1, value: prev.value + num(s.expectedAmount) });
    }
    if (l?.required) {
      loanCases++;
      const st = l.status || "pending";
      const amt = num(l.amount);
      if (st === "approved" || st === "disbursed") loanSanctionedCount++;
      loanAppliedAmount += amt;
      if (st === "disbursed") loanDisbursedAmount += amt;
      const prev = loanMap.get(st) ?? { count: 0, value: 0 };
      loanMap.set(st, { count: prev.count + 1, value: prev.value + amt });
    }
    return {
      projectId: r.projectId,
      projectName: r.projectName,
      subsidyStatus: s?.applicable ? s.status || "Pending" : "N/A",
      subsidyExpected: num(s?.expectedAmount),
      subsidyReceived: num(s?.receivedAmount),
      loanStatus: l?.required ? l.status || "pending" : "N/A",
      loanBank: l?.financier || "—",
      loanDisbursed: l?.required && l.status === "disbursed" ? num(l.amount) : 0,
    };
  }).filter((c) => c.subsidyStatus !== "N/A" || c.loanStatus !== "N/A");

  return {
    subsidyEligible, subsidyDisbursedCount, subsidyExpected, subsidyReceived,
    loanCases, loanSanctionedCount, loanAppliedAmount, loanDisbursedAmount,
    subsidyByStatus: [...subMap.entries()].map(([label, v]) => ({ label, ...v })),
    loanByStatus: [...loanMap.entries()].map(([label, v]) => ({ label, ...v })),
    cases,
  };
}

export async function queryInventoryReport(tenantId: string): Promise<InventoryReport> {
  const activeItems = and(eq(inventoryItems.tenantId, tenantId), eq(inventoryItems.status, "active"));
  const [[summary], [vendorCnt], catRows, lowRows, topVendorRows] = await Promise.all([
    db().select({
      total: count(),
      low: sql<number>`count(*) filter (where ${inventoryItems.reorderLevel} > 0 and ${inventoryItems.currentStock} <= ${inventoryItems.reorderLevel})::int`,
      out: sql<number>`count(*) filter (where ${inventoryItems.currentStock} <= 0)::int`,
      val: sql<number>`coalesce(sum(${inventoryItems.currentStock} * ${inventoryItems.costPrice}), 0)::float8`,
    }).from(inventoryItems).where(activeItems),
    db().select({ n: count() }).from(vendors).where(and(eq(vendors.tenantId, tenantId), eq(vendors.status, "active"))),
    db().select({
      category: inventoryItems.category,
      n: count(),
      val: sql<number>`coalesce(sum(${inventoryItems.currentStock} * ${inventoryItems.costPrice}), 0)::float8`,
    }).from(inventoryItems).where(activeItems).groupBy(inventoryItems.category).orderBy(desc(sql`3`)),
    db().select({
      id: inventoryItems.id, sku: inventoryItems.sku, name: inventoryItems.name,
      currentStock: inventoryItems.currentStock, reorderLevel: inventoryItems.reorderLevel,
      unit: inventoryItems.unit, costPrice: inventoryItems.costPrice,
    }).from(inventoryItems).where(and(activeItems, sql`${inventoryItems.reorderLevel} > 0 and ${inventoryItems.currentStock} <= ${inventoryItems.reorderLevel}`)).limit(15),
    db().select({
      id: vendors.id, name: vendors.name,
      poCount: count(purchaseOrders.id),
      totalSpend: sql<number>`coalesce(sum(${purchaseOrders.grandTotal}), 0)::float8`,
    }).from(vendors).leftJoin(purchaseOrders, and(eq(purchaseOrders.vendorId, vendors.id), ne(purchaseOrders.status, "cancelled")))
      .where(and(eq(vendors.tenantId, tenantId), eq(vendors.status, "active"))).groupBy(vendors.id, vendors.name).orderBy(desc(sql`4`)).limit(10),
  ]);

  return {
    totalSkus: summary?.total ?? 0,
    lowStock: summary?.low ?? 0,
    outOfStock: summary?.out ?? 0,
    stockValuation: num(summary?.val),
    activeVendors: vendorCnt?.n ?? 0,
    byCategory: catRows.map((r) => ({ label: r.category || "Uncategorized", count: r.n, value: num(r.val) })),
    lowStockItems: lowRows.map((r) => ({ id: r.id, sku: r.sku, name: r.name, currentStock: num(r.currentStock), reorderLevel: num(r.reorderLevel), unit: r.unit, valuation: num(r.currentStock) * num(r.costPrice) })),
    topVendors: topVendorRows.map((r) => ({ id: r.id, name: r.name, poCount: r.poCount, totalSpend: num(r.totalSpend) })),
  };
}

export async function queryServiceReport(tenantId: string, since: Date | null): Promise<ServiceReport> {
  const where = and(eq(serviceRequests.tenantId, tenantId), dateFilter(serviceRequests.createdAt, since));
  const [byStatus, byCategory, byPriority] = await Promise.all([
    db().select({ status: serviceRequests.status, n: count() }).from(serviceRequests).where(where).groupBy(serviceRequests.status),
    db().select({ category: serviceRequests.category, n: count() }).from(serviceRequests).where(where).groupBy(serviceRequests.category).orderBy(desc(count())),
    db().select({ priority: serviceRequests.priority, n: count() }).from(serviceRequests).where(where).groupBy(serviceRequests.priority),
  ]);
  const totalTickets = byStatus.reduce((s, r) => s + r.n, 0);
  const completedTickets = byStatus.filter((r) => r.status === "completed").reduce((s, r) => s + r.n, 0);
  const openTickets = byStatus.filter((r) => r.status !== "completed" && r.status !== "cancelled").reduce((s, r) => s + r.n, 0);
  return {
    totalTickets,
    openTickets,
    completedTickets,
    resolutionRate: totalTickets > 0 ? Math.round((completedTickets / totalTickets) * 100) : 0,
    byStatus: byStatus.map((r) => ({ label: r.status, count: r.n })),
    byCategory: byCategory.map((r) => ({ label: r.category, count: r.n })),
    byPriority: byPriority.map((r) => ({ label: r.priority, count: r.n })),
  };
}
