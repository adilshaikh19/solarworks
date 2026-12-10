import { toCsv } from "@/core/api/csv";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { queryFinanceReport, queryInventoryReport, queryServiceReport, querySubsidyLoanReport } from "./finance-ops";
import { queryProjectsReport, querySalesReport } from "./sales-projects";
import type { ReportRange, ReportsPayload, ReportTab } from "./types";

function rangeStart(range: ReportRange, now = new Date()): Date | null {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (range === "30d") { d.setUTCDate(d.getUTCDate() - 30); return d; }
  if (range === "90d") { d.setUTCDate(d.getUTCDate() - 90); return d; }
  if (range === "6m") { d.setUTCMonth(d.getUTCMonth() - 6); return d; }
  if (range === "ytd") return new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  return null;
}

export async function getReports(actor: Actor, range: ReportRange = "90d"): Promise<ReportsPayload> {
  assertCan(actor, "analytics", "read");
  const since = rangeStart(range);
  const [sales, projects, finance, subsidyLoans, inventory, service] = await Promise.all([
    querySalesReport(actor.tenantId, since),
    queryProjectsReport(actor.tenantId, since),
    queryFinanceReport(actor.tenantId, since),
    querySubsidyLoanReport(actor.tenantId),
    queryInventoryReport(actor.tenantId),
    queryServiceReport(actor.tenantId, since),
  ]);
  return { range, since: since ? since.toISOString().slice(0, 10) : null, sales, projects, finance, subsidyLoans, inventory, service };
}

function rowsForTab(data: ReportsPayload, tab: ReportTab): Record<string, unknown>[] {
  switch (tab) {
    case "sales":
      return [
        ...data.sales.leadsByStatus.map((r) => ({ section: "Leads by Status", name: r.label, count: r.count, value: r.value ?? 0 })),
        ...data.sales.leadsBySource.map((r) => ({ section: "Leads by Source", name: r.label, count: r.count, value: r.value ?? 0 })),
        ...data.sales.byOwner.map((r) => ({ section: "Team Performance", name: r.name, count: r.total, converted: r.converted, value: r.value })),
      ];
    case "projects":
      return data.projects.recentProjects.map((p) => ({
        project: p.name, customer: p.customer, status: p.status, systemSize: p.systemSize ?? "", contractValue: p.contractValue,
      }));
    case "finance":
      return [
        ...data.finance.invoicesByStatus.map((r) => ({ section: "Invoices by Status", name: r.label, count: r.count, amount: r.value ?? 0 })),
        ...data.finance.paymentsByMethod.map((r) => ({ section: "Payments by Method", name: r.label, count: r.count, amount: r.value ?? 0 })),
        ...data.finance.monthlyCollections.map((m) => ({ section: "Monthly Collections", name: m.month, count: "", amount: m.collected })),
      ];
    case "subsidy_loans":
      return data.subsidyLoans.cases.map((c) => ({
        project: c.projectName, subsidyStatus: c.subsidyStatus, subsidyExpected: c.subsidyExpected,
        subsidyReceived: c.subsidyReceived, loanStatus: c.loanStatus, bank: c.loanBank, loanDisbursed: c.loanDisbursed,
      }));
    case "inventory":
      return [
        ...data.inventory.byCategory.map((c) => ({ section: "Category Valuation", name: c.label, count: c.count, value: c.value ?? 0 })),
        ...data.inventory.topVendors.map((v) => ({ section: "Top Vendors", name: v.name, count: v.poCount, value: v.totalSpend })),
      ];
    case "service":
      return [
        ...data.service.byStatus.map((r) => ({ section: "By Status", name: r.label, count: r.count })),
        ...data.service.byCategory.map((r) => ({ section: "By Category", name: r.label, count: r.count })),
        ...data.service.byPriority.map((r) => ({ section: "By Priority", name: r.label, count: r.count })),
      ];
  }
}

export async function exportReportCsv(actor: Actor, tab: ReportTab, range: ReportRange = "90d"): Promise<Response> {
  const data = await getReports(actor, range);
  const rows = rowsForTab(data, tab);
  const csv = rows.length > 0 ? toCsv(rows) : "message\r\nNo records in selected range";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="report-${tab}-${range}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
