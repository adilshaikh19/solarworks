"use client";

import { Plus, RefreshCw, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ExportButton } from "@/components/common/export-button";
import { ERPSelect } from "@/components/common/erp-select";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { RecordFormDialog } from "@/modules/contacts/components/record-form-dialog";
import type { FieldDef, Option } from "@/modules/contacts/types";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";

type Filter = { name: string; label: string; options: Option[] };

type Props<T extends { id: string }> = {
  title: string;
  /** "Vendor" -> "New Vendor", "Edit Vendor". */
  noun: string;
  icon: LucideIcon;
  endpoint: string;
  columns: Column<T>[];
  fields: FieldDef[];
  filters?: Filter[];
  /** Cards between the header and the toolbar. */
  stats?: React.ReactNode;
  /** Re-fetch this when the list refreshes (e.g. stat cards). */
  onRefresh?: () => void;
  canCreate: boolean;
  canUpdate: boolean;
  /** Fixed list filters (e.g. `{ projectId }` on a project tab). */
  params?: Record<string, string>;
  /** Fixed values sent on create (e.g. the project this list belongs to). */
  extra?: Record<string, string>;
  /** Inside another page: no page header or negative margins. */
  embedded?: boolean;
  /** Show an "Assigned To" picker in the form. */
  assignable?: boolean;
  searchPlaceholder?: string;
  /** Extra header buttons. */
  actions?: React.ReactNode;
  /** Buttons in a last "Actions" column; clicking them does not open the edit dialog. */
  rowActions?: (row: T) => React.ReactNode;
};

/** List page for catalog records: header, optional stat cards, search + filters, table, pagination, create/edit dialog. */
export function CatalogView<T extends { id: string }>(p: Props<T>) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const debounced = useDebounced(search);
  const { data, loading, error, refresh } = useList<T>(p.endpoint, { search: debounced, ...filters, ...p.params, page, pageSize });
  const columns: Column<T>[] = p.rowActions
    ? [...p.columns, { key: "actions", header: "Actions", align: "right", render: (row) => <div onClick={(e) => e.stopPropagation()}>{p.rowActions!(row)}</div> }]
    : p.columns;
  const reload = () => { refresh(); p.onRefresh?.(); };

  return (
    <div className={p.embedded ? "flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white" : "-m-4 flex min-h-0 flex-col overflow-hidden bg-white lg:-m-6"}>
      {!p.embedded && <PageHeader
        icon={p.icon}
        title={p.title}
        badge={`${data?.total ?? 0} total`}
        actions={
          <>
            {p.actions}
            <ExportButton endpoint={p.endpoint} params={{ search: debounced, ...filters, ...p.params }} />
            <ERPButton variant="secondary" icon={RefreshCw} loading={loading} onClick={reload} aria-label="Refresh" />
            {p.canCreate && <ERPButton icon={Plus} onClick={() => setEditing("new")}>New {p.noun}</ERPButton>}
          </>
        }
      />}
      {p.stats}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 px-5 py-3">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder={p.searchPlaceholder ?? "Search..."} />
        {p.embedded && p.canCreate && <ERPButton className="ml-auto order-last" icon={Plus} onClick={() => setEditing("new")}>New {p.noun}</ERPButton>}
        {p.filters?.map((f) => (
          <div key={f.name} className="w-[170px]">
            <ERPSelect value={filters[f.name] ?? ""} onChange={(v) => { setFilters((s) => ({ ...s, [f.name]: v })); setPage(1); }} options={[{ value: "", label: f.label }, ...f.options]} />
          </div>
        ))}
      </div>
      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}
      <DataTable selectable={false} loading={loading && !data} columns={columns} data={data?.items ?? []} onRowClick={p.canUpdate ? setEditing : undefined} />
      <Pagination
        currentPage={page}
        totalPages={data?.pageCount ?? 1}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[20, 50, 100]}
        totalRecords={data?.total ?? 0}
        onPageChange={setPage}
        onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
      />
      {editing && (
        <RecordFormDialog
          noAssignee={!p.assignable}
          title={editing === "new" ? `New ${p.noun}` : `Edit ${p.noun}`}
          endpoint={p.endpoint}
          fields={p.fields}
          record={editing === "new" ? null : editing}
          extra={p.extra}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
