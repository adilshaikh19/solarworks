"use client";

import { BadgePercent, BarChart3, Boxes, Download, FolderKanban, IndianRupee, LifeBuoy, RefreshCw, TrendingUp } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { PageLoader } from "@/components/common/page-loader";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import type { ReportRange, ReportsPayload, ReportTab } from "../types";
import { FinanceReportTab, InventoryReportTab, ServiceReportTab, SubsidyLoansReportTab } from "./finance-ops-tabs";
import { ProjectsReportTab, SalesReportTab } from "./sales-projects-tabs";

const TABS: { key: ReportTab; label: string; icon: typeof TrendingUp }[] = [
  { key: "sales", label: "Sales & Pipeline", icon: TrendingUp },
  { key: "projects", label: "Projects & Tasks", icon: FolderKanban },
  { key: "finance", label: "Finance & Billing", icon: IndianRupee },
  { key: "subsidy_loans", label: "Subsidy & Loans", icon: BadgePercent },
  { key: "inventory", label: "Inventory & Vendors", icon: Boxes },
  { key: "service", label: "Service & AMC", icon: LifeBuoy },
];

const RANGES: { value: ReportRange; label: string }[] = [
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "6m", label: "Last 6 Months" },
  { value: "ytd", label: "This Year (YTD)" },
  { value: "all", label: "All Time" },
];

/** Comprehensive Reports & Analytics workspace with per-tab CSV export. */
export function ReportsView() {
  const [tab, setTab] = useState<ReportTab>("sales");
  const [range, setRange] = useState<ReportRange>("90d");
  const { data, loading, error, refresh } = useResource<ReportsPayload>(`/api/reports?range=${range}`);

  const exportUrl = `/api/reports/export?tab=${tab}&range=${range}`;

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f8fafc] lg:-m-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#007aff]/10 text-[#007aff]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-slate-900">Reports & Analytics</h1>
            <p className="text-[11.5px] text-slate-500">
              {data?.since ? `Showing data since ${data.since}` : "Showing all-time CRM & EPC metrics"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-[155px]">
            <ERPSelect value={range} onChange={(v) => setRange(v as ReportRange)} options={RANGES} />
          </div>
          <ERPButton variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh reports" />
          <a href={exportUrl} download>
            <ERPButton icon={Download}>Export CSV</ERPButton>
          </a>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 lg:px-5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-[12.5px] font-medium transition-colors",
                active ? "border-[#007aff] text-[#007aff]" : "border-transparent text-slate-600 hover:text-slate-900",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-5">
        {error && <p className="mb-3 text-[13px] font-medium text-destructive">{error}</p>}
        {loading && !data ? (
          <PageLoader />
        ) : data ? (
          <>
            {tab === "sales" && <SalesReportTab data={data.sales} />}
            {tab === "projects" && <ProjectsReportTab data={data.projects} />}
            {tab === "finance" && <FinanceReportTab data={data.finance} />}
            {tab === "subsidy_loans" && <SubsidyLoansReportTab data={data.subsidyLoans} />}
            {tab === "inventory" && <InventoryReportTab data={data.inventory} />}
            {tab === "service" && <ServiceReportTab data={data.service} />}
          </>
        ) : null}
      </div>
    </div>
  );
}
