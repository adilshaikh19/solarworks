"use client";

import { AlertTriangle, CheckCircle2, CheckSquare, Clock, ListTodo, Plus, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { CatalogView } from "@/components/common/catalog-view";
import { DataTable } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ExportButton } from "@/components/common/export-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { toOptions } from "@/lib/format";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import { RecordFormDialog } from "@/modules/contacts/components/record-form-dialog";
import { useAssigneeOptions } from "@/modules/contacts/components/use-assignees";
import type { FieldDef } from "@/modules/contacts/types";
import { useProjectOptions } from "@/modules/ops/use-project-options";
import { PRIORITIES, TASK_STATUSES } from "../schema";
import { TASK_COLUMNS, TaskMobileCard, type TaskRow, type TaskSummary } from "./task-mobile-card";

/** Modern Tasks page: KpiStrip, single-line toolbar, collapsible side filters, mobile cards & 95dvh drawer. */
export function TasksView({ canCreate, canUpdate, projectId }: { canCreate: boolean; canUpdate: boolean; projectId?: string }) {
  const projects = useProjectOptions();
  const assignees = useAssigneeOptions();
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<TaskRow | "new" | null>(null);

  const allFields: FieldDef[] = [
    { name: "title", label: "Title", required: true },
    { name: "projectId", label: "Project", options: projects },
    { name: "priority", label: "Priority", options: toOptions(PRIORITIES) },
    { name: "status", label: "Status", options: toOptions(TASK_STATUSES) },
    { name: "dueDate", label: "Due Date", type: "date" },
    { name: "description", label: "Description", type: "textarea" },
  ];
  const fields = projectId ? allFields.filter((f) => f.name !== "projectId") : allFields;

  const debounced = useDebounced(search);
  const summary = useResource<TaskSummary>(projectId ? null : "/api/tasks/summary");
  const { data, loading, error, refresh } = useList<TaskRow>("/api/tasks", {
    search: debounced,
    ...values,
    ...(projectId ? { projectId } : {}),
    page,
    pageSize,
  });

  if (projectId) {
    return (
      <CatalogView<TaskRow>
        title="Tasks"
        noun="Task"
        icon={CheckSquare}
        endpoint="/api/tasks"
        columns={TASK_COLUMNS}
        fields={fields}
        assignable
        filters={[
          { name: "status", label: "All Statuses", options: toOptions(TASK_STATUSES) },
          { name: "priority", label: "All Priorities", options: toOptions(PRIORITIES) },
        ]}
        searchPlaceholder="Search tasks..."
        canCreate={canCreate}
        canUpdate={canUpdate}
        embedded
        params={{ projectId }}
        extra={{ projectId }}
      />
    );
  }

  const reload = () => { refresh(); summary.refresh(); };
  const s = summary.data;
  const activeFilterCount = Object.values(values).filter(Boolean).length;
  const filterDefs = [
    { name: "status", label: "Status", options: toOptions(TASK_STATUSES) },
    { name: "priority", label: "Priority", options: toOptions(PRIORITIES) },
    { name: "assignedTo", label: "Assigned To", options: assignees },
  ];

  const kpis: KpiItem[] = [
    { label: "Open Tasks", value: s?.open ?? 0, hint: `${s?.total ?? 0} total tasks`, icon: ListTodo, tone: "teal" },
    { label: "Overdue", value: s?.overdue ?? 0, hint: "Past due date", icon: Clock, tone: (s?.overdue ?? 0) > 0 ? "rose" : "slate" },
    { label: "Blocked", value: s?.blocked ?? 0, hint: "Needs attention", icon: AlertTriangle, tone: (s?.blocked ?? 0) > 0 ? "amber" : "slate" },
    { label: "Completed", value: s?.done ?? 0, hint: "Finished tasks", icon: CheckCircle2, tone: "green" },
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
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search tasks..." />
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ExportButton endpoint="/api/tasks" params={{ search: debounced, ...values }} />
          <ERPButton variant="secondary" icon={RefreshCw} loading={loading} onClick={reload} aria-label="Refresh" />
          {canCreate && <ERPButton icon={Plus} onClick={() => setEditing("new")} className="hidden sm:inline-flex">New Task</ERPButton>}
        </div>
      </div>

      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel
          open={filterOpen}
          filters={filterDefs}
          values={values}
          onFilter={(name, v) => { setValues((st) => ({ ...st, [name]: v })); setPage(1); }}
          onClear={() => { setSearch(""); setValues({}); setPage(1); }}
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DataTable
            selectable={false}
            loading={loading && !data}
            columns={TASK_COLUMNS}
            data={data?.items ?? []}
            mobileCard={(t) => <TaskMobileCard task={t} canEdit={canUpdate} onEdit={() => setEditing(t)} />}
            onRowClick={canUpdate ? setEditing : undefined}
          />
          <Pagination
            currentPage={page}
            totalPages={data?.pageCount ?? 1}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[20, 50, 100]}
            totalRecords={data?.total ?? 0}
            onPageChange={setPage}
            onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
          />
        </div>
      </div>

      {canCreate && (
        <button
          type="button"
          onClick={() => setEditing("new")}
          aria-label="New Task"
          className="fixed bottom-14 right-4 z-30 flex h-11 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-[13px] font-semibold text-white shadow-lg transition-transform active:scale-95 sm:hidden"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>New Task</span>
        </button>
      )}

      <FilterSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        filters={filterDefs}
        values={values}
        onFilter={(name, v) => { setValues((st) => ({ ...st, [name]: v })); setPage(1); }}
        onClear={() => { setSearch(""); setValues({}); setPage(1); }}
      />

      {editing && (
        <RecordFormDialog
          title={editing === "new" ? "New Task" : `Edit ${editing.number}`}
          endpoint="/api/tasks"
          fields={fields}
          record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
