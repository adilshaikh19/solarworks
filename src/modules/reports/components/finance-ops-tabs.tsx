"use client";

import { AlertCircle, BadgePercent, Banknote, Boxes, CheckCircle2, IndianRupee, Landmark, LifeBuoy, PackageX, ShoppingCart, Truck, Wrench } from "lucide-react";
import Link from "next/link";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { formatCurrency } from "@/lib/utils";
import type { FinanceReport, InventoryReport, ServiceReport, SubsidyLoanReport } from "../types";
import { BarBreakdown, ReportCard, ReportTable } from "./report-widgets";

export function FinanceReportTab({ data }: { data: FinanceReport }) {
  const kpis: KpiItem[] = [
    { label: "Total Invoiced", value: formatCurrency(data.invoiced), hint: "Issued bills", icon: IndianRupee, tone: "teal" },
    { label: "Collected", value: formatCurrency(data.collected), hint: "Payments received", icon: CheckCircle2, tone: "green" },
    { label: "Outstanding", value: formatCurrency(data.outstanding), hint: `${data.overdueCount} overdue (${formatCurrency(data.overdueAmount)})`, icon: AlertCircle, tone: data.overdueCount > 0 ? "amber" : "slate" },
    { label: "PO Spend", value: formatCurrency(data.poSpend), hint: `${data.poCount} purchase orders`, icon: ShoppingCart, tone: "violet" },
  ];

  const maxCol = Math.max(...data.monthlyCollections.map((m) => m.collected), 1);

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ReportCard title="Invoices by Status" subtitle="Billing state & amounts">
          <BarBreakdown rows={data.invoicesByStatus} tone="teal" showValue />
        </ReportCard>
        <ReportCard title="Payments by Method" subtitle="UPI, Bank Transfer, Cheque, Cash">
          <BarBreakdown rows={data.paymentsByMethod} tone="emerald" showValue />
        </ReportCard>
      </div>
      <ReportCard title="Monthly Collections Trend" subtitle="Last 6 months payment receipts">
        <div className="grid grid-cols-6 items-end gap-3 pt-4">
          {data.monthlyCollections.map((m) => {
            const h = Math.max(Math.round((m.collected / maxCol) * 110), m.collected > 0 ? 10 : 4);
            return (
              <div key={m.month} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-semibold tabular-nums text-slate-700">{formatCurrency(m.collected)}</span>
                <div className="flex h-28 w-full items-end justify-center rounded-lg bg-slate-50 px-2 pb-1">
                  <div className="w-full max-w-[36px] rounded-t-md bg-teal-500 transition-all" style={{ height: `${h}px` }} />
                </div>
                <span className="font-mono text-[11px] text-slate-500">{m.month.slice(2)}</span>
              </div>
            );
          })}
        </div>
      </ReportCard>
    </div>
  );
}

export function SubsidyLoansReportTab({ data }: { data: SubsidyLoanReport }) {
  const kpis: KpiItem[] = [
    { label: "Subsidy Eligible", value: data.subsidyEligible, hint: `${data.subsidyDisbursedCount} disbursed`, icon: BadgePercent, tone: "teal" },
    { label: "Subsidy Received", value: formatCurrency(data.subsidyReceived), hint: `Expected ${formatCurrency(data.subsidyExpected)}`, icon: IndianRupee, tone: "green" },
    { label: "Loan Cases", value: data.loanCases, hint: `${data.loanSanctionedCount} sanctioned / disbursed`, icon: Landmark, tone: "blue" },
    { label: "Loan Disbursed", value: formatCurrency(data.loanDisbursedAmount), hint: `Applied ${formatCurrency(data.loanAppliedAmount)}`, icon: Banknote, tone: "violet" },
  ];

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ReportCard title="Subsidy Claims by Stage" subtitle="MNRE / PM Surya Ghar status">
          <BarBreakdown rows={data.subsidyByStatus} tone="teal" showValue />
        </ReportCard>
        <ReportCard title="Loans by Stage" subtitle="Bank / NBFC processing">
          <BarBreakdown rows={data.loanByStatus} tone="blue" showValue />
        </ReportCard>
      </div>
      <ReportCard title="Project Subsidy & Loan Register" subtitle="Project-wise claim and financing status">
        <ReportTable
          headers={[
            { label: "Project" },
            { label: "Subsidy Status" },
            { label: "Expected / Recv", align: "right" },
            { label: "Loan Status" },
            { label: "Bank" },
            { label: "Loan Disbursed", align: "right" },
          ]}
          rows={data.cases.slice(0, 20).map((c) => [
            <Link key="p" href={`/dashboard/projects/${c.projectId}?tab=subsidy`} className="font-semibold text-[#007aff] hover:underline">{c.projectName}</Link>,
            c.subsidyStatus,
            `${formatCurrency(c.subsidyExpected)} / ${formatCurrency(c.subsidyReceived)}`,
            c.loanStatus,
            c.loanBank,
            formatCurrency(c.loanDisbursed),
          ])}
        />
      </ReportCard>
    </div>
  );
}

export function InventoryReportTab({ data }: { data: InventoryReport }) {
  const kpis: KpiItem[] = [
    { label: "Active SKUs", value: data.totalSkus, hint: `${data.activeVendors} active vendors`, icon: Boxes, tone: "teal" },
    { label: "Stock Valuation", value: formatCurrency(data.stockValuation), hint: "On hand × cost price", icon: IndianRupee, tone: "green" },
    { label: "Low Stock", value: data.lowStock, hint: "At or below reorder level", icon: AlertCircle, tone: data.lowStock > 0 ? "amber" : "slate" },
    { label: "Out of Stock", value: data.outOfStock, hint: "Zero on hand", icon: PackageX, tone: data.outOfStock > 0 ? "rose" : "slate" },
  ];

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ReportCard title="Inventory Valuation by Category" subtitle="SKUs & stock value">
          <BarBreakdown rows={data.byCategory} tone="teal" showValue />
        </ReportCard>
        <ReportCard title="Top Vendors by PO Spend" subtitle="Active vendor procurement">
          <ReportTable
            headers={[{ label: "Vendor" }, { label: "POs", align: "right" }, { label: "Total Spend", align: "right" }]}
            rows={data.topVendors.map((v) => [
              <span key="n" className="inline-flex items-center gap-1.5 font-medium text-slate-900"><Truck className="h-3.5 w-3.5 text-slate-400" />{v.name}</span>,
              v.poCount,
              <span key="s" className="font-semibold text-slate-900">{formatCurrency(v.totalSpend)}</span>,
            ])}
          />
        </ReportCard>
      </div>
      <ReportCard title="Low Stock Alert Items" subtitle="Items at or below reorder threshold">
        <ReportTable
          headers={[{ label: "SKU" }, { label: "Item" }, { label: "On Hand", align: "right" }, { label: "Reorder At", align: "right" }, { label: "Valuation", align: "right" }]}
          rows={data.lowStockItems.map((i) => [
            <span key="k" className="font-mono text-[11.5px] text-slate-500">{i.sku}</span>,
            <span key="n" className="font-medium text-slate-900">{i.name}</span>,
            <span key="c" className="font-semibold text-rose-600">{i.currentStock} {i.unit}</span>,
            `${i.reorderLevel} ${i.unit}`,
            formatCurrency(i.valuation),
          ])}
          empty="All items are well stocked"
        />
      </ReportCard>
    </div>
  );
}

export function ServiceReportTab({ data }: { data: ServiceReport }) {
  const kpis: KpiItem[] = [
    { label: "Total Tickets", value: data.totalTickets, hint: "Service & AMC requests", icon: LifeBuoy, tone: "teal" },
    { label: "Open Tickets", value: data.openTickets, hint: "Needs resolution", icon: Wrench, tone: data.openTickets > 0 ? "amber" : "slate" },
    { label: "Completed", value: data.completedTickets, hint: "Closed tickets", icon: CheckCircle2, tone: "green" },
    { label: "Resolution Rate", value: `${data.resolutionRate}%`, hint: "Completed / total", icon: BadgePercent, tone: "blue" },
  ];

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-3">
        <ReportCard title="Tickets by Status" subtitle="Current queue breakdown">
          <BarBreakdown rows={data.byStatus} tone="teal" />
        </ReportCard>
        <ReportCard title="Tickets by Category" subtitle="Maintenance, Warranty, Net Metering">
          <BarBreakdown rows={data.byCategory} tone="blue" />
        </ReportCard>
        <ReportCard title="Tickets by Priority" subtitle="Urgency distribution">
          <BarBreakdown rows={data.byPriority} tone="amber" />
        </ReportCard>
      </div>
    </div>
  );
}
