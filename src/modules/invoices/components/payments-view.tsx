"use client";

import { AlertCircle, CheckCircle2, Receipt, RefreshCw, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { humanize, toOptions } from "@/lib/format";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { useResource } from "@/lib/use-resource";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_METHODS } from "../constants";
import { PaymentMobileCard, type PaymentListRow } from "./payment-mobile-card";
import type { Summary } from "./types";

const COLUMNS: Column<PaymentListRow>[] = [
  { key: "date", header: "Date", render: (p) => formatDate(p.paymentDate) },
  { key: "amount", header: "Amount", align: "right", render: (p) => <b className="text-emerald-600">{formatCurrency(p.amount)}</b> },
  { key: "invoice", header: "Invoice", render: (p) => <Link href={`/dashboard/invoices/${p.invoiceId}`} className="font-mono text-[12px] font-semibold text-[#007aff] hover:underline">{p.invoiceNumber}</Link> },
  { key: "customer", header: "Customer & Project", render: (p) => <div className="flex flex-col"><span className="font-medium text-slate-800">{p.customerName || "--"}</span><span className="text-[11px] text-slate-500">{p.projectName}</span></div> },
  { key: "method", header: "Method", render: (p) => humanize(p.method) },
  { key: "ref", header: "Reference", render: (p) => <span className="font-mono text-[11px] text-slate-500">{p.reference || "--"}</span> },
];

/** Zoho-style Payments & Finance page: flush 3-column metric bar, single-line toolbar, side filters & mobile cards. */
export function PaymentsView() {
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const summary = useResource<Summary>("/api/invoices/summary");
  const { data, loading, error, refresh } = useList<PaymentListRow>("/api/payments", {
    search: useDebounced(search),
    method: values.method || undefined,
    page,
    pageSize,
  });
  const reload = () => { refresh(); summary.refresh(); };
  const s = summary.data;

  const filterDefs = [{ name: "method", label: "Payment Method", options: toOptions(PAYMENT_METHODS) }];
  const activeFilterCount = Object.values(values).filter(Boolean).length;

  const kpis: KpiItem[] = [
    { label: "Total Collected", value: formatCurrency(s?.collected ?? 0), hint: "Across all receipts", icon: CheckCircle2, tone: "green" },
    { label: "Outstanding", value: formatCurrency(s?.outstanding ?? 0), hint: "Still to collect", icon: AlertCircle, tone: (s?.outstanding ?? 0) > 0 ? "amber" : "slate" },
    { label: "Receipts", value: s?.receipts ?? 0, hint: "Individual payments", icon: Receipt, tone: "teal" },
  ];

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
      <div className="border-b border-slate-200 bg-[#f8fafc] p-3">
        <KpiStrip items={kpis} cols={3} />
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
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search reference, invoice, customer..." />
          </div>
        </div>
        <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={reload} aria-label="Refresh" />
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
              mobileCard={(row) => <PaymentMobileCard row={row} />}
            />
          </div>
          <Pagination currentPage={page} totalPages={data?.pageCount ?? 1} rowsPerPage={pageSize} rowsPerPageOptions={[20, 50, 100]} totalRecords={data?.total ?? 0} onPageChange={setPage} onRowsPerPageChange={(sz) => { setPageSize(sz); setPage(1); }} />
        </div>
      </div>
    </div>
  );
}
