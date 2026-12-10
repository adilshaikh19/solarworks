"use client";

import { BadgePercent, CheckCircle2, Clock, IndianRupee, RefreshCw, SlidersHorizontal } from "lucide-react";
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
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { SubsidyTrackerRow } from "../subsidy-list";
import { SUBSIDY_STATUSES } from "../validators";
import { SubsidyMobileCard } from "./subsidy-mobile-card";

type Summary = { eligibleCount: number; pendingCount: number; expectedTotal: number; receivedTotal: number };

const COLUMNS: Column<SubsidyTrackerRow>[] = [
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
  {
    key: "scheme",
    header: "Scheme & Portal ID",
    render: (r) => (
      <div className="flex flex-col">
        <span className="font-medium text-slate-800">{r.scheme || "—"}</span>
        <span className="font-mono text-[11px] text-slate-500">{r.applicationId || "No ID yet"}</span>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  {
    key: "checklist",
    header: "Checklist",
    render: (r) => {
      const pct = Math.round((r.checklistDone / r.checklistTotal) * 100);
      return (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[11.5px] text-slate-600">{r.checklistDone}/{r.checklistTotal}</span>
        </div>
      );
    },
  },
  { key: "expected", header: "Expected", align: "right", render: (r) => formatCurrency(r.expectedAmount) },
  { key: "received", header: "Received", align: "right", render: (r) => <span className="font-semibold text-emerald-700">{formatCurrency(r.receivedAmount)}</span> },
  { key: "date", header: "Disbursed On", render: (r) => (r.receivedDate ? formatDate(r.receivedDate) : "—") },
];

/** Company-wide MNRE / PM Surya Ghar Subsidy Tracker. */
export function SubsidyTrackerView() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({ scope: "applicable" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, loading, error, refresh } = useList<SubsidyTrackerRow>("/api/subsidy-tracker", {
    search: useDebounced(search),
    status: values.status || undefined,
    scope: values.scope?.includes("all") ? "all" : "applicable",
    page,
    pageSize,
  });

  const summary = (data as (typeof data & { summary?: Summary }) | undefined)?.summary;
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const activeFilterCount = (values.status ? 1 : 0) + (values.scope === "all" ? 1 : 0);

  const filterDefs = [
    { name: "status", label: "Subsidy Status", options: SUBSIDY_STATUSES.map((s) => ({ value: s, label: s })) },
    { name: "scope", label: "Projects", options: [{ value: "applicable", label: "Subsidy Applicable Only" }, { value: "all", label: "All Projects" }] },
  ];

  const kpis: KpiItem[] = [
    { label: "Eligible Projects", value: summary?.eligibleCount ?? 0, hint: "Subsidy applicable", icon: BadgePercent, tone: "teal" },
    { label: "Pending Claim", value: summary?.pendingCount ?? 0, hint: "Not yet disbursed", icon: Clock, tone: (summary?.pendingCount ?? 0) > 0 ? "amber" : "slate" },
    { label: "Expected Subsidy", value: formatCurrency(summary?.expectedTotal ?? 0), hint: "Total portal claims", icon: IndianRupee, tone: "violet" },
    { label: "Disbursed", value: formatCurrency(summary?.receivedTotal ?? 0), hint: "Received in bank", icon: CheckCircle2, tone: "green" },
  ];

  const openProject = (projectId: string) =>
    router.push(`/dashboard/projects/${projectId}?tab=subsidy&from=${encodeURIComponent("/dashboard/subsidy-tracker")}`);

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
            className={cn(
              "hidden h-8.5 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors lg:inline-flex",
              filterOpen ? "border-[#007aff]/40 bg-blue-50 text-[#007aff]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-bold text-white">{activeFilterCount}</span>}
          </button>
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-bold text-white">{activeFilterCount}</span>}
            </button>
            <FilterSheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              filters={filterDefs}
              values={values}
              onFilter={(name, val) => { setValues((v) => ({ ...v, [name]: val })); setPage(1); }}
              onClear={() => { setValues({ scope: "applicable" }); setPage(1); }}
            />
          </div>
          <div className="min-w-0 max-w-xs flex-1">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search project, customer, portal ID..." />
          </div>
        </div>
        <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel
          open={filterOpen}
          filters={filterDefs}
          values={values}
          onFilter={(name, val) => { setValues((v) => ({ ...v, [name]: val })); setPage(1); }}
          onClear={() => { setValues({ scope: "applicable" }); setPage(1); }}
        />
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
              mobileCard={(r) => <SubsidyMobileCard row={r} onClick={() => openProject(r.projectId)} />}
            />
          </div>
          <Pagination
            currentPage={page}
            totalPages={data?.pageCount ?? 1}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[20, 50, 100]}
            totalRecords={total}
            onPageChange={setPage}
            onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
          />
        </div>
      </div>
    </div>
  );
}
