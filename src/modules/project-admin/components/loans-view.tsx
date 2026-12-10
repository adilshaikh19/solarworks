"use client";

import { Banknote, CheckCircle2, Clock, IndianRupee, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { StatusBadge } from "@/components/common/status-badge";
import { toOptions } from "@/lib/format";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { cn, formatCurrency } from "@/lib/utils";
import type { LoanTrackerRow } from "../loans-list";
import { LOAN_STATUSES } from "../validators";
import { LoanMobileCard } from "./loan-mobile-card";

type Summary = { loanCount: number; pendingCount: number; totalAmount: number; disbursedTotal: number };

const COLUMNS: Column<LoanTrackerRow>[] = [
  {
    key: "project",
    header: "Project & Customer",
    render: (r) => (
      <div className="flex flex-col">
        <span className="font-semibold text-slate-900">{r.projectName}</span>
        <span className="text-[11.5px] text-slate-500">{r.customerName}{r.systemSize ? ` · ${r.systemSize}` : ""}</span>
      </div>
    ),
  },
  { key: "financier", header: "Financier / Bank", render: (r) => <span className="font-medium text-slate-800">{r.financier || "—"}</span> },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  { key: "amount", header: "Loan Amount", align: "right", render: (r) => <span className="font-semibold text-slate-900">{formatCurrency(r.amount)}</span> },
  {
    key: "terms",
    header: "Rate / Tenure",
    render: (r) => <span className="text-slate-600">{r.interestRate > 0 ? `${r.interestRate}%` : "—"} · {r.tenureMonths > 0 ? `${r.tenureMonths} mo` : "—"}</span>,
  },
  { key: "emi", header: "Est. EMI / mo", align: "right", render: (r) => (r.estimatedEmi > 0 ? formatCurrency(r.estimatedEmi) : "—") },
];

/** Company-wide Solar Loans & Financing tracker. */
export function LoansView() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({ scope: "required" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, loading, error, refresh } = useList<LoanTrackerRow>("/api/loans", {
    search: useDebounced(search),
    status: values.status || undefined,
    scope: values.scope?.includes("all") ? "all" : "required",
    page,
    pageSize,
  });

  const summary = (data as (typeof data & { summary?: Summary }) | undefined)?.summary;
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const activeFilterCount = (values.status ? 1 : 0) + (values.scope?.includes("all") ? 1 : 0);

  const filterDefs = [
    { name: "status", label: "Loan Status", options: toOptions(LOAN_STATUSES) },
    { name: "scope", label: "Projects", options: [{ value: "required", label: "Loan Required Only" }, { value: "all", label: "All Projects" }] },
  ];

  const kpis: KpiItem[] = [
    { label: "Loan Cases", value: summary?.loanCount ?? 0, hint: "Financing required", icon: Banknote, tone: "teal" },
    { label: "Pending / Approved", value: summary?.pendingCount ?? 0, hint: "Awaiting disbursement", icon: Clock, tone: (summary?.pendingCount ?? 0) > 0 ? "amber" : "slate" },
    { label: "Total Loan Value", value: formatCurrency(summary?.totalAmount ?? 0), hint: "Sanctioned & pipeline", icon: IndianRupee, tone: "violet" },
    { label: "Disbursed", value: formatCurrency(summary?.disbursedTotal ?? 0), hint: "Credited amount", icon: CheckCircle2, tone: "green" },
  ];

  const openProject = (projectId: string) =>
    router.push(`/dashboard/projects/${projectId}?tab=loan&from=${encodeURIComponent("/dashboard/loans")}`);

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
      <div className="border-b border-slate-200 bg-[#f8fafc] p-3">
        <KpiStrip items={kpis} />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            className={cn("hidden h-8.5 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors lg:inline-flex", filterOpen ? "border-[#007aff]/40 bg-blue-50 text-[#007aff]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-bold text-white">{activeFilterCount}</span>}
          </button>
          <div className="lg:hidden">
            <button type="button" onClick={() => setSheetOpen(true)} className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-bold text-white">{activeFilterCount}</span>}
            </button>
            <FilterSheet open={sheetOpen} onOpenChange={setSheetOpen} filters={filterDefs} values={values} onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }} onClear={() => { setValues({ scope: "required" }); setPage(1); }} />
          </div>
          <div className="min-w-0 max-w-xs flex-1">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search project, customer, bank..." />
          </div>
        </div>
        <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel open={filterOpen} filters={filterDefs} values={values} onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }} onClear={() => { setValues({ scope: "required" }); setPage(1); }} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {error && <p className="px-4 py-2.5 text-[13px] font-medium text-destructive">{error}</p>}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <DataTable
              selectable={false}
              keyField="projectId"
              loading={loading && !data}
              columns={COLUMNS}
              data={rows}
              onRowClick={(r) => openProject(r.projectId)}
              mobileCard={(r) => <LoanMobileCard row={r} onClick={() => openProject(r.projectId)} />}
            />
          </div>
          <Pagination currentPage={page} totalPages={data?.pageCount ?? 1} rowsPerPage={pageSize} rowsPerPageOptions={[20, 50, 100]} totalRecords={total} onPageChange={setPage} onRowsPerPageChange={(s) => { setPageSize(s); setPage(1); }} />
        </div>
      </div>
    </div>
  );
}
