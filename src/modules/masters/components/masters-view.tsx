"use client";

import { Edit2, Plus, Power, RefreshCw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { SearchInput } from "@/components/common/search-input";
import { StatusBadge } from "@/components/common/status-badge";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { MASTER_CATEGORIES, MASTER_META, type MasterCategory } from "../constants";
import { MasterFormDialog, type MasterRow } from "./master-form-dialog";

type Props = { canCreate: boolean; canUpdate: boolean };

/** Scalable Masters workspace: left category list on desktop, dropdown picker on mobile. */
export function MastersView({ canCreate, canUpdate }: Props) {
  const [category, setCategory] = useState<MasterCategory>("state");
  const [catQuery, setCatQuery] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<MasterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<MasterRow | null | "new">(null);

  const meta = MASTER_META[category];

  useEffect(() => {
    let cancelled = false;
    void api<MasterRow[]>(`/api/masters?category=${category}&includeInactive=true`)
      .then((data) => {
        if (!cancelled) { setRows(data); setLoading(false); }
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, reloadKey]);

  const refresh = () => { setLoading(true); setReloadKey((k) => k + 1); };
  const switchCategory = (next: MasterCategory) => {
    if (next === category) return;
    setLoading(true);
    setSearch("");
    setCategory(next);
  };

  async function toggleActive(row: MasterRow) {
    await api(`/api/masters/${row.id}`, { method: "PATCH", json: { isActive: !row.isActive } });
    refresh();
  }

  const visibleCats = MASTER_CATEGORIES.filter((c) => MASTER_META[c].label.toLowerCase().includes(catQuery.trim().toLowerCase()));
  const filtered = rows.filter(
    (r) => r.name.toLowerCase().includes(search.toLowerCase()) || (r.parentName ?? "").toLowerCase().includes(search.toLowerCase()),
  );

  const columns: Column<MasterRow>[] = [
    { key: "name", header: `${meta.singular} Name`, render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
    ...(meta.parentCategory
      ? [{ key: "parentName", header: MASTER_META[meta.parentCategory].singular, render: (r: MasterRow) => <span className="text-slate-600">{r.parentName ?? "--"}</span> }]
      : []),
    { key: "isActive", header: "Status", render: (r) => <StatusBadge status={r.isActive ? "active" : "disabled"} /> },
    ...(canUpdate
      ? [{
          key: "actions",
          header: "",
          align: "right" as const,
          render: (r: MasterRow) => (
            <div className="flex items-center justify-end gap-1.5">
              <button type="button" onClick={() => setEditing(r)} aria-label={`Edit ${r.name}`} className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void toggleActive(r)}
                title={r.isActive ? "Deactivate" : "Activate"}
                aria-label={r.isActive ? `Deactivate ${r.name}` : `Activate ${r.name}`}
                className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors", r.isActive ? "border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100")}
              >
                <Power className="h-3.5 w-3.5" />
              </button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <div className="-m-4 flex min-h-0 flex-1 overflow-hidden bg-white lg:-m-6">
      {/* Desktop: clean left category sidebar */}
      <aside className="hidden w-[224px] shrink-0 flex-col border-r border-slate-200 bg-[#f4f6f9] md:flex">
        <div className="border-b border-slate-200/80 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={catQuery}
              onChange={(e) => setCatQuery(e.target.value)}
              placeholder="Search masters..."
              className="h-8 w-full rounded-md border border-slate-200 bg-white pl-8 pr-2 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-[#007aff] focus:outline-none"
            />
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {visibleCats.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => switchCategory(cat)}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[12px] transition-colors",
                  active ? "border border-slate-200 bg-white font-semibold text-[#007aff] shadow-2xs" : "font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900",
                )}
              >
                <span className="truncate">{MASTER_META[cat].label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-5">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-[170px]">
              <ERPSelect
                searchable
                value={category}
                options={MASTER_CATEGORIES.map((c) => ({ value: c, label: MASTER_META[c].label }))}
                onChange={(v) => switchCategory(v as MasterCategory)}
                className="h-8 border-slate-300 bg-white"
              />
            </div>
          </div>
          <h2 className="hidden text-[15px] font-semibold text-slate-900 md:block">{meta.label}</h2>

          <div className="flex flex-1 items-center justify-end gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder={`Search ${meta.label.toLowerCase()}...`} wrapperClassName="flex-1 sm:flex-none" className="h-8 sm:w-[220px]" />
            <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
            {canCreate && (
              <ERPButton size="sm" icon={Plus} onClick={() => setEditing("new")}>
                Add <span className="hidden sm:inline">{meta.singular}</span>
              </ERPButton>
            )}
          </div>
        </div>

        <DataTable selectable={false} loading={loading} columns={columns} data={filtered} />
      </div>

      {editing !== null && (
        <MasterFormDialog category={category} record={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={refresh} />
      )}
    </div>
  );
}
