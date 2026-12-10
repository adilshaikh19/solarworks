"use client";

import { AlertCircle, CheckCircle2, IndianRupee, Plus, Receipt, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ExportButton } from "@/components/common/export-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize, toOptions } from "@/lib/format";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { useResource } from "@/lib/use-resource";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { SHOWN_STATUSES } from "../constants";
import { CreateInvoiceDialog } from "./create-invoice-dialog";
import { InvoiceMobileCard } from "./invoice-mobile-card";
import type { InvoiceRow, Summary } from "./types";

const COLUMNS: Column<InvoiceRow>[] = [
  {
    key: "number",
    header: "Invoice",
    render: (i) => (
      <div className="flex flex-col">
        <span className="font-mono text-[12px] font-semibold text-slate-900">{i.number}</span>
        <span className="text-[11px] capitalize text-slate-500">{humanize(i.type)}</span>
      </div>
    ),
  },
  {
    key: "customer",
    header: "Customer & Project",
    render: (i) => (
      <div className="flex flex-col">
        <span className="max-w-[200px] truncate font-medium text-slate-800">{i.billing.name || "--"}</span>
        <span className="max-w-[200px] truncate text-[11px] text-slate-500">{i.projectName}</span>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
  { key: "due", header: "Due", render: (i) => <span className="text-slate-600">{formatDate(i.dueDate)}</span> },
  { key: "total", header: "Total", align: "right", render: (i) => <span className="font-semibold text-slate-900">{formatCurrency(i.grandTotal)}</span> },
  { key: "paid", header: "Paid", align: "right", render: (i) => <span className="font-medium text-emerald-600">{formatCurrency(i.amountPaid)}</span> },
  { key: "balance", header: "Balance", align: "right", render: (i) => <span className="font-medium text-slate-700">{formatCurrency(i.balanceDue)}</span> },
];

/** Zoho-style Invoices page: flush KPI bar, single-line toolbar, side filters, mobile cards & 95dvh drawer. */
export function InvoicesView({ canCreate }: { canCreate: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const debounced = useDebounced(search);
  const summary = useResource<Summary>("/api/invoices/summary");
  const { data, loading, error, refresh } = useList<InvoiceRow>("/api/invoices", { search: debounced, status: values.status || undefined, page, pageSize });
  const reload = () => { refresh(); summary.refresh(); };
  const s = summary.data;

  const filterDefs = [{ name: "status", label: "Status", options: toOptions(SHOWN_STATUSES) }];
  const activeFilterCount = Object.values(values).filter(Boolean).length;
  const openInv = (id: string) => router.push(`/dashboard/invoices/${id}`);

  const kpis: KpiItem[] = [
    { label: "Total Invoiced", value: formatCurrency(s?.invoiced ?? 0), hint: "Issued invoices", icon: IndianRupee, tone: "teal" },
    { label: "Total Collected", value: formatCurrency(s?.collected ?? 0), hint: "Payments received", icon: CheckCircle2, tone: "green" },
    { label: "Outstanding", value: formatCurrency(s?.outstanding ?? 0), hint: "Pending balance", icon: AlertCircle, tone: (s?.outstanding ?? 0) > 0 ? "amber" : "slate" },
    { label: "Receipts", value: s?.receipts ?? 0, hint: "Individual payments", icon: Receipt, tone: "violet" },
  ];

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
            <FilterSheet open={sheetOpen} onOpenChange={setSheetOpen} filters={filterDefs} values={values} onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }} onClear={() => { setValues({}); setPage(1); }} />
          </div>
          <div className="min-w-0 max-w-xs flex-1">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search invoice # or customer..." />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ExportButton endpoint="/api/invoices" params={{ search: debounced, ...values }} />
          <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={reload} aria-label="Refresh" />
          {canCreate && <ERPButton size="sm" icon={Plus} onClick={() => setCreating(true)} className="hidden sm:inline-flex">New Invoice</ERPButton>}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel open={filterOpen} filters={filterDefs} values={values} onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }} onClear={() => { setValues({}); setPage(1); }} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {error && <p className="px-4 py-2.5 text-[13px] font-medium text-destructive">{error}</p>}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <DataTable
              selectable={false}
              loading={loading && !data}
              columns={COLUMNS}
              data={data?.items ?? []}
              onRowClick={(i) => openInv(i.id)}
              mobileCard={(i) => <InvoiceMobileCard invoice={i} onClick={() => openInv(i.id)} />}
            />
          </div>
          <Pagination currentPage={page} totalPages={data?.pageCount ?? 1} rowsPerPage={pageSize} rowsPerPageOptions={[20, 50, 100]} totalRecords={data?.total ?? 0} onPageChange={setPage} onRowsPerPageChange={(s) => { setPageSize(s); setPage(1); }} />
        </div>
      </div>

      {canCreate && (
        <button type="button" onClick={() => setCreating(true)} aria-label="New Invoice" className="fixed bottom-14 right-4 z-30 flex h-11 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-[13px] font-semibold text-white shadow-lg active:scale-95 sm:hidden">
          <Plus className="h-4 w-4 stroke-[2.5]" /><span>New Invoice</span>
        </button>
      )}
      {creating && <CreateInvoiceDialog onClose={() => setCreating(false)} onCreated={openInv} />}
    </div>
  );
}
