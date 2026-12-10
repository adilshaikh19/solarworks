"use client";

import { Archive, Plus, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable, type Column, type MobileCardCtx } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { Pagination } from "@/components/common/pagination";
import { api } from "@/lib/api-client";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import type { FieldDef } from "../types";
import { RecordFormDialog } from "./record-form-dialog";
import { RecordsActions } from "./records-actions";
import { RecordsToolbar, type FilterDef } from "./records-toolbar";
import { useAssigneeOptions } from "./use-assignees";

export type BoardProps<R> = { rows: R[]; loading: boolean; refresh: () => void };

type Props<R extends { id: string }> = {
  icon: LucideIcon;
  title: string;
  singular: string;
  /** Module slug: used for `/api/<slug>` and `/dashboard/<slug>`. */
  slug: string;
  columns: Column<R>[] | ((refresh: () => void) => Column<R>[]);
  fields: FieldDef[];
  filters: FilterDef[];
  canCreate: boolean;
  /** Optional route for creating a record (e.g. `/dashboard/leads/new` intercepted drawer). */
  createHref?: string;
  /** Optional alternative layout (kanban); adds a view switch. */
  board?: (props: BoardProps<R>) => React.ReactNode;
  /** Optional mobile card renderer for `< md` viewports. */
  mobileCard?: (row: R, ctx: MobileCardCtx, refresh: () => void) => React.ReactNode;
  /** Optional custom row click handler (defaults to `/dashboard/<slug>/<id>`). */
  onRowClick?: (row: R, refresh: () => void) => void;
  /** Enables row checkboxes and bulk archive. */
  canDelete?: boolean;
};

/** List page shared by leads and customers. */
export function RecordsView<R extends { id: string }>(props: Props<R>) {
  const { slug, board, mobileCard } = props;
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [mode, setMode] = useState<"list" | "board">("list");
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const assignees = useAssigneeOptions();
  const isBoard = mode === "board" && board !== undefined;

  const { data, loading, error, refresh } = useList<R>(`/api/${slug}`, {
    ...values,
    search: useDebounced(search),
    page: isBoard ? 1 : page,
    pageSize: isBoard ? 100 : pageSize,
  });

  useEffect(() => {
    const onRefresh = (e: Event) => {
      if ((e as CustomEvent<string>).detail === slug) refresh();
    };
    window.addEventListener("records:refresh", onRefresh);
    return () => window.removeEventListener("records:refresh", onRefresh);
  }, [slug, refresh]);

  const openCreate = () => (props.createHref ? router.push(props.createHref) : setCreating(true));
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const columns = typeof props.columns === "function" ? props.columns(refresh) : props.columns;
  const filters = [...props.filters, { name: "assignedTo", label: "Owners", options: assignees }];

  const archiveSelected = async () => {
    setArchiving(true);
    await Promise.allSettled(selected.map((id) => api(`/api/${slug}/${id}`, { method: "DELETE" })));
    setSelected([]);
    setArchiving(false);
    setConfirmOpen(false);
    refresh();
  };

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
      <RecordsToolbar
        search={search}
        onSearch={(v) => { setSearch(v); setPage(1); }}
        filters={filters}
        values={values}
        onFilter={(name, v) => { setValues((s) => ({ ...s, [name]: v })); setPage(1); }}
        onClear={() => { setSearch(""); setValues({}); setPage(1); }}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        actions={
          <RecordsActions
            slug={slug}
            singular={props.singular}
            mode={mode}
            hasBoard={Boolean(board)}
            loading={loading}
            selectedCount={selected.length}
            canCreate={props.canCreate}
            canDelete={props.canDelete}
            queryParams={{ ...values, search }}
            onModeChange={setMode}
            onRefresh={refresh}
            onCreate={openCreate}
            onArchiveSelected={() => setConfirmOpen(true)}
          />
        }
      />
      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel
          open={filterOpen}
          filters={filters}
          values={values}
          onFilter={(name, v) => { setValues((s) => ({ ...s, [name]: v })); setPage(1); }}
          onClear={() => { setSearch(""); setValues({}); setPage(1); }}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {isBoard ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3">
              {board({ rows, loading: loading && !data, refresh })}
              {data && data.total > rows.length && (
                <p className="mt-2 text-[11px] text-slate-500">Showing the latest {rows.length}. Filter to narrow down.</p>
              )}
            </div>
          ) : (
            <>
              <DataTable
                selectable={!!props.canDelete}
                selectedIds={selected}
                onSelectRow={(id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
                onSelectAll={() => setSelected((s) => (s.length === rows.length ? [] : rows.map((x) => x.id)))}
                loading={loading && !data}
                columns={columns}
                data={rows}
                mobileCard={mobileCard ? (row, ctx) => mobileCard(row, ctx, refresh) : undefined}
                onRowClick={(r) => (props.onRowClick ? props.onRowClick(r, refresh) : router.push(`/dashboard/${slug}/${r.id}`))}
              />
              <Pagination
                currentPage={page}
                totalPages={data?.pageCount ?? 1}
                rowsPerPage={pageSize}
                rowsPerPageOptions={[20, 50, 100]}
                totalRecords={total}
                onPageChange={setPage}
                onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
              />
            </>
          )}
        </div>
      </div>

      {props.canCreate && selected.length === 0 && (
        <button
          type="button"
          onClick={openCreate}
          aria-label={`Add ${props.singular}`}
          className="fixed bottom-14 right-4 z-30 flex h-11 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-[13px] font-semibold text-white shadow-lg transition-transform active:scale-95 sm:hidden"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add {props.singular}</span>
        </button>
      )}

      {selected.length > 0 && props.canDelete && (
        <div className="fixed inset-x-3 bottom-4 z-30 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-white shadow-xl sm:hidden">
          <span className="text-[13px] font-medium">{selected.length} selected</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSelected([])} className="text-[12px] text-slate-300">Clear</button>
            <ERPButton size="sm" variant="danger" icon={Archive} onClick={() => setConfirmOpen(true)}>Archive</ERPButton>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Archive ${selected.length} ${selected.length === 1 ? props.singular : `${props.singular}s`}?`}
        description="Archived records are hidden from active views but can be restored later if needed."
        confirmLabel="Archive"
        variant="danger"
        loading={archiving}
        onConfirm={archiveSelected}
      />

      {creating && (
        <RecordFormDialog
          title={`Add ${props.singular}`}
          endpoint={`/api/${slug}`}
          fields={props.fields}
          record={null}
          onClose={() => setCreating(false)}
          onSaved={refresh}
        />
      )}
    </div>
  );
}
