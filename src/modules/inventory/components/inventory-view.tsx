"use client";

import { AlertCircle, ArrowLeftRight, Boxes, IndianRupee, PackageX, Plus, RefreshCw, SlidersHorizontal } from "lucide-react";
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
import { toOptions } from "@/lib/format";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { useResource } from "@/lib/use-resource";
import { cn, formatCurrency } from "@/lib/utils";
import { RecordFormDialog } from "@/modules/contacts/components/record-form-dialog";
import type { FieldDef } from "@/modules/contacts/types";
import { ITEM_STATUSES } from "../constants";
import { InventoryMobileCard } from "./inventory-mobile-card";
import { StockDialog } from "./stock-dialog";
import type { InventorySummary, Item } from "./types";

const BASE_FIELDS: FieldDef[] = [
  { name: "sku", label: "SKU", required: true },
  { name: "name", label: "Item Name", required: true },
  { name: "category", label: "Category" },
  { name: "unit", label: "Unit", masterCategory: "unit" },
  { name: "openingStock", label: "Opening Stock", type: "number", createOnly: true },
  { name: "reorderLevel", label: "Reorder Level", type: "number" },
  { name: "location", label: "Location" },
  { name: "vendor", label: "Preferred Vendor" },
  { name: "costPrice", label: "Cost Price", type: "number" },
  { name: "sellingPrice", label: "Selling Price", type: "number" },
  { name: "status", label: "Status", options: toOptions(ITEM_STATUSES) },
  { name: "description", label: "Description", type: "textarea" },
];

/** Zoho-style Inventory catalog: flush KPI bar, single-line toolbar, side filters, mobile cards & 95dvh drawer. */
export function InventoryView({ canCreate, canUpdate }: { canCreate: boolean; canUpdate: boolean }) {
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [stocking, setStocking] = useState<Item | null>(null);

  const debounced = useDebounced(search);
  const summary = useResource<InventorySummary>("/api/inventory/summary");
  const vendors = useResource<{ items: { id: string; name: string }[] }>("/api/vendors?status=active&pageSize=100");
  const { data, loading, error, refresh } = useList<Item>("/api/inventory", { search: debounced, ...values, page, pageSize });

  const reload = () => { refresh(); summary.refresh(); };
  const s = summary.data;
  const vendorOptions = (vendors.data?.items ?? []).map((v) => ({ value: v.name, label: v.name }));
  const fields = BASE_FIELDS.map((f) => (f.name === "vendor" ? { ...f, options: vendorOptions } : f));
  const activeFilterCount = Object.values(values).filter(Boolean).length;

  const filterDefs = [
    { name: "status", label: "Status", options: toOptions(ITEM_STATUSES) },
    { name: "lowStock", label: "Stock Level", options: [{ value: "true", label: "Low stock only" }] },
  ];

  const columns: Column<Item>[] = [
    { key: "name", header: "Item & SKU", render: (i) => <div className="flex flex-col"><span className="font-semibold text-slate-900">{i.name}</span><span className="font-mono text-[11px] text-slate-500">{i.sku}</span></div> },
    { key: "category", header: "Category", render: (i) => i.category },
    {
      key: "stock",
      header: "Stock Level",
      render: (i) => {
        const low = i.reorderLevel > 0 && i.currentStock <= i.reorderLevel;
        return <span className={low ? "font-bold text-rose-600" : "font-semibold text-slate-800"}>{i.currentStock} {i.unit}{low && " • low"}</span>;
      },
    },
    { key: "reorder", header: "Reorder At", render: (i) => i.reorderLevel },
    { key: "location", header: "Location", render: (i) => i.location || "--" },
    { key: "cost", header: "Unit Cost", align: "right", render: (i) => formatCurrency(i.costPrice) },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "actions", header: "", align: "right", render: (i) => <div onClick={(e) => e.stopPropagation()}><ERPButton size="sm" variant="secondary" icon={ArrowLeftRight} onClick={() => setStocking(i)}>Stock</ERPButton></div> },
  ];

  const kpis: KpiItem[] = [
    { label: "Total Catalog", value: s?.items ?? 0, hint: "Active SKUs", icon: Boxes, tone: "teal" },
    { label: "Low Stock Risk", value: s?.low ?? 0, hint: "At or below reorder", icon: AlertCircle, tone: (s?.low ?? 0) > 0 ? "amber" : "slate" },
    { label: "Out of Stock", value: s?.out ?? 0, hint: "Zero on hand", icon: PackageX, tone: (s?.out ?? 0) > 0 ? "rose" : "slate" },
    { label: "Stock Valuation", value: formatCurrency(s?.value ?? 0), hint: "On hand × cost", icon: IndianRupee, tone: "green" },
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
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search item, SKU, category..." />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ExportButton endpoint="/api/inventory" params={{ search: debounced, ...values }} />
          <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={reload} aria-label="Refresh" />
          {canCreate && <ERPButton size="sm" icon={Plus} onClick={() => setEditing("new")} className="hidden sm:inline-flex">New Item</ERPButton>}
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
              columns={columns}
              data={data?.items ?? []}
              onRowClick={canUpdate ? setEditing : undefined}
              mobileCard={(item) => <InventoryMobileCard item={item} canEdit={canUpdate} onEdit={() => setEditing(item)} onStock={() => setStocking(item)} />}
            />
          </div>
          <Pagination currentPage={page} totalPages={data?.pageCount ?? 1} rowsPerPage={pageSize} rowsPerPageOptions={[20, 50, 100]} totalRecords={data?.total ?? 0} onPageChange={setPage} onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }} />
        </div>
      </div>

      {canCreate && (
        <button type="button" onClick={() => setEditing("new")} aria-label="Add Item" className="fixed bottom-14 right-4 z-30 flex h-11 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-[13px] font-semibold text-white shadow-lg active:scale-95 sm:hidden">
          <Plus className="h-4 w-4 stroke-[2.5]" /><span>Add Item</span>
        </button>
      )}
      {editing && <RecordFormDialog noAssignee title={editing === "new" ? "New Item" : "Edit Item"} endpoint="/api/inventory" fields={fields} record={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      {stocking && <StockDialog item={stocking} canMove={canUpdate} onClose={() => setStocking(null)} onChanged={reload} />}
    </div>
  );
}
