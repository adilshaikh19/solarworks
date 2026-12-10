"use client";

import { Calendar, FileText, RefreshCw, SlidersHorizontal, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { StatusBadge } from "@/components/common/status-badge";
import { toOptions } from "@/lib/format";
import { useList } from "@/lib/use-list";
import { cn, formatDate } from "@/lib/utils";
import { PROPOSAL_STATUSES } from "../constants";
import { rupees } from "./types";

type Row = {
  id: string;
  entityType: string;
  entityId: string;
  parentName: string | null;
  status: string;
  version: string;
  grandTotal: number;
  validUntil: string | null;
  createdAt: string;
};

const COLUMNS: Column<Row>[] = [
  {
    key: "id",
    header: "Proposal",
    render: (p) => (
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#007aff]">
          <FileText className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="font-mono text-[12px] font-semibold text-slate-900">#{p.id.slice(-6).toUpperCase()}</span>
          <span className="text-[11px] text-slate-500">{p.version}</span>
        </div>
      </div>
    ),
  },
  {
    key: "for",
    header: "Client & Type",
    render: (p) => (
      <div className="flex flex-col">
        <span className="max-w-[240px] truncate font-semibold text-slate-900">{p.parentName ?? "Unknown"}</span>
        <span className="text-[11px] capitalize text-slate-500">{p.entityType}</span>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  { key: "value", header: "Offer Value", align: "right", render: (p) => <span className="font-semibold tabular-nums text-slate-900">{rupees(p.grandTotal)}</span> },
  { key: "valid", header: "Valid Until", render: (p) => <span className="text-slate-600">{p.validUntil ? formatDate(p.validUntil) : "—"}</span> },
  { key: "created", header: "Created", render: (p) => <span className="text-slate-500">{formatDate(p.createdAt)}</span> },
];

/** Proposals list page: single-line toolbar, collapsible side filters, responsive mobile cards (no KPIs). */
export function ProposalsListView() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, loading, error, refresh } = useList<Row>("/api/proposals/all", {
    status: values.status || undefined,
    entityType: values.entityType || undefined,
    page,
    pageSize,
  });

  const q = search.trim().toLowerCase();
  const rows = (data?.items ?? []).filter((p) => {
    if (!q) return true;
    const code = `#${p.id.slice(-6).toLowerCase()}`;
    return (p.parentName ?? "").toLowerCase().includes(q) || code.includes(q) || p.version.toLowerCase().includes(q);
  });

  const activeFilterCount = Object.values(values).filter(Boolean).length;
  const filterDefs = [
    { name: "status", label: "Status", options: toOptions(PROPOSAL_STATUSES) },
    { name: "entityType", label: "Linked To", options: [{ value: "lead", label: "Lead" }, { value: "customer", label: "Customer" }] },
  ];

  const openProposal = (p: Row) => router.push(`/dashboard/proposals/${p.id}?from=${encodeURIComponent("/dashboard/proposals")}`);

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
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
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-semibold text-white">{activeFilterCount}</span>}
          </button>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-semibold text-white">{activeFilterCount}</span>}
          </button>
          <SearchInput value={search} onChange={setSearch} placeholder="Search proposals by client or #ID..." />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[12px] text-slate-500 sm:inline">{data?.total ?? 0} proposals</span>
          <ERPButton variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
        </div>
      </div>

      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel
          open={filterOpen}
          filters={filterDefs}
          values={values}
          onFilter={(name, v) => { setValues((s) => ({ ...s, [name]: v })); setPage(1); }}
          onClear={() => { setSearch(""); setValues({}); setPage(1); }}
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DataTable
            selectable={false}
            loading={loading && !data}
            columns={COLUMNS}
            data={rows}
            onRowClick={openProposal}
            mobileCard={(p) => (
              <div onClick={() => openProposal(p)} className="cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs active:bg-slate-50">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">#{p.id.slice(-6).toUpperCase()}</span>
                      <span className="text-[11px] text-slate-400">· {p.version}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 truncate text-[13.5px] font-semibold text-slate-900">{p.parentName ?? "Unknown"}</p>
                  </div>
                  <span className="shrink-0 text-[13.5px] font-bold tabular-nums text-slate-900">{rupees(p.grandTotal)}</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11.5px] text-slate-500">
                  <span className="flex items-center gap-1 capitalize"><User className="h-3 w-3 text-slate-400" />{p.entityType}</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3 text-slate-400" />{p.validUntil ? `Valid ${formatDate(p.validUntil)}` : formatDate(p.createdAt)}</span>
                </div>
              </div>
            )}
          />
          <Pagination
            currentPage={page}
            totalPages={data?.pageCount ?? 1}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[20, 50, 100]}
            totalRecords={data?.total ?? 0}
            onPageChange={setPage}
            onRowsPerPageChange={(s) => { setPageSize(s); setPage(1); }}
          />
        </div>
      </div>

      <FilterSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        filters={filterDefs}
        values={values}
        onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }}
        onClear={() => { setSearch(""); setValues({}); setPage(1); }}
      />
    </div>
  );
}
