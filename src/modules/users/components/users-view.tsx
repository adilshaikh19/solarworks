"use client";

import { Plus, RefreshCw, Shield, SlidersHorizontal, UserPlus } from "lucide-react";
import { useState } from "react";
import { DataTable } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { ROLES } from "@/core/rbac/roles";
import { getRoleLabel } from "@/lib/roles-ui";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import type { RoleItem } from "../roles-service";
import type { UserRow } from "../types";
import { RolesDrawer } from "./roles-drawer";
import { UserFormDialog } from "./user-form-dialog";
import { UserMobileCard } from "./user-mobile-card";
import { usersColumns } from "./users-columns";

type Props = { currentUserId: string; canManage: boolean };
type DialogState = { user: UserRow | null } | null;

const ROLE_OPTIONS = ROLES.map((r) => ({ value: r, label: getRoleLabel(r) }));
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "disabled", label: "Inactive" },
];

/** Zoho-style User Management view: single-line toolbar, side filters, mobile cards & sticky pagination. */
export function UsersView({ currentUserId, canManage }: Props) {
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const rolesRes = useResource<RoleItem[]>(canManage ? "/api/roles" : null);

  const { data, loading, error, refresh } = useList<UserRow>("/api/users", {
    page,
    pageSize,
    search: useDebounced(search),
    role: values.role || undefined,
    status: values.status || undefined,
    sort: "createdAt",
    order: "desc",
  });

  const roleOptions = (rolesRes.data ?? []).length > 0 ? rolesRes.data!.map((r) => ({ value: r.slug, label: r.name })) : ROLE_OPTIONS;
  const filterDefs = [
    { name: "role", label: "Role", options: roleOptions },
    { name: "status", label: "Status", options: STATUS_OPTIONS },
  ];
  const activeFilterCount = Object.values(values).filter(Boolean).length;

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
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
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email, phone..." />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
          {canManage && <ERPButton size="sm" variant="secondary" icon={Shield} onClick={() => setRolesOpen(true)}>Manage Roles</ERPButton>}
          {canManage && <ERPButton size="sm" icon={UserPlus} onClick={() => setDialog({ user: null })} className="hidden sm:inline-flex">Add Member</ERPButton>}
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
              columns={usersColumns(canManage, (user) => setDialog({ user }))}
              data={data?.items ?? []}
              onRowClick={canManage ? (user) => setDialog({ user }) : undefined}
              mobileCard={(user) => <UserMobileCard user={user} canManage={canManage} onEdit={() => setDialog({ user })} />}
            />
          </div>
          <Pagination currentPage={page} totalPages={data?.pageCount ?? 1} rowsPerPage={pageSize} rowsPerPageOptions={[20, 50, 100]} totalRecords={data?.total ?? 0} onPageChange={setPage} onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }} />
        </div>
      </div>

      {canManage && (
        <button type="button" onClick={() => setDialog({ user: null })} aria-label="Add Member" className="fixed bottom-14 right-4 z-30 flex h-11 items-center gap-1.5 rounded-full bg-[#007aff] px-4 text-[13px] font-semibold text-white shadow-lg active:scale-95 sm:hidden">
          <Plus className="h-4 w-4 stroke-[2.5]" /><span>Add Member</span>
        </button>
      )}
      {dialog && <UserFormDialog user={dialog.user} isSelf={dialog.user?.id === currentUserId} onClose={() => setDialog(null)} onSaved={refresh} />}
      {rolesOpen && <RolesDrawer onClose={() => setRolesOpen(false)} onChanged={() => { rolesRes.refresh(); refresh(); }} />}
    </div>
  );
}
