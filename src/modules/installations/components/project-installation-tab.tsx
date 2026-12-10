"use client";

import { CheckCircle2, HardHat, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { toOptions } from "@/lib/format";
import { useList } from "@/lib/use-list";
import { cn } from "@/lib/utils";
import { useAssigneeOptions } from "../../contacts/components/use-assignees";
import { INSTALLATION_STATUSES, READINESS_KEYS, type ChecklistItem, type Readiness } from "../schema";
import { DEFAULT_SOLAR_STEPS, GATE_LABELS, type InstallationRecord } from "./installation-presets";

function InstallationEditor({ row, canUpdate, onSaved }: { row: InstallationRecord; canUpdate: boolean; onSaved: () => void }) {
  const assignees = useAssigneeOptions();
  const [status, setStatus] = useState(row.status);
  const [assignedTo, setAssignedTo] = useState(row.assignedTo ?? "");
  const [plannedStart, setPlannedStart] = useState(row.plannedStart ?? "");
  const [plannedEnd, setPlannedEnd] = useState(row.plannedEnd ?? "");
  const [gates, setGates] = useState<Readiness>(row.readiness);
  const [list, setList] = useState<ChecklistItem[]>(row.checklist);
  const [notes, setNotes] = useState(row.notes ?? "");
  const [newItem, setNewItem] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = READINESS_KEYS.length + list.length;
  const doneCount = READINESS_KEYS.filter((k) => gates[k]).length + list.filter((c) => c.done).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const addItem = () => {
    const label = newItem.trim();
    if (!label) return;
    setList([...list, { label, done: false }]);
    setNewItem("");
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await api(`/api/installations/${row.id}`, {
        method: "PATCH",
        json: { status, assignedTo: assignedTo || null, plannedStart: plannedStart || null, plannedEnd: plannedEnd || null, readiness: gates, checklist: list, notes: notes || null },
      });
      setDirty(false);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save installation");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && <FormAlert message={error} />}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <StatusBadge status={status} />
            <div className="h-2 max-w-[140px] flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="shrink-0 text-[12px] font-semibold text-slate-700">{doneCount}/{total} ({pct}%)</span>
          </div>
          {canUpdate && <ERPButton className="hidden h-9 sm:inline-flex" icon={Save} loading={saving} disabled={!dirty} onClick={() => void save()}>{dirty ? "Save Changes" : "Saved"}</ERPButton>}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="space-y-1">
            <span className="block text-[10.5px] font-medium text-slate-500">Status</span>
            <ERPSelect disabled={!canUpdate} value={status} options={toOptions(INSTALLATION_STATUSES)} className="h-9 w-full border-slate-300 bg-white text-[12px]" onChange={(v) => { setStatus(v); setDirty(true); }} />
          </div>
          <div className="space-y-1">
            <span className="block text-[10.5px] font-medium text-slate-500">Supervisor</span>
            <ERPSelect searchable disabled={!canUpdate} value={assignedTo} options={[{ value: "", label: "Unassigned" }, ...assignees]} placeholder="Supervisor" className="h-9 w-full border-slate-300 bg-white text-[12px]" onChange={(v) => { setAssignedTo(v); setDirty(true); }} />
          </div>
          <div className="space-y-1">
            <span className="block text-[10.5px] font-medium text-slate-500">Planned Start</span>
            <Input type="date" disabled={!canUpdate} value={plannedStart} onChange={(e) => { setPlannedStart(e.target.value); setDirty(true); }} className="h-9 w-full border-slate-300 bg-white text-[12px]" />
          </div>
          <div className="space-y-1">
            <span className="block text-[10.5px] font-medium text-slate-500">Planned End</span>
            <Input type="date" disabled={!canUpdate} value={plannedEnd} onChange={(e) => { setPlannedEnd(e.target.value); setDirty(true); }} className="h-9 w-full border-slate-300 bg-white text-[12px]" />
          </div>
        </div>

        {canUpdate && (
          <ERPButton className="h-9 w-full sm:hidden" icon={Save} loading={saving} disabled={!dirty} onClick={() => void save()}>
            {dirty ? "Save Changes" : "Saved"}
          </ERPButton>
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1.45fr]">
        <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <h3 className="text-[13px] font-semibold text-slate-900">1. Pre-Site Readiness</h3>
          <div className="divide-y divide-slate-100">
            {READINESS_KEYS.map((k) => (
              <label key={k} className="flex cursor-pointer items-center gap-2.5 py-2.5 text-[13px] text-slate-700">
                <input type="checkbox" disabled={!canUpdate} checked={gates[k]} onChange={(e) => { setGates({ ...gates, [k]: e.target.checked }); setDirty(true); }} className="h-4 w-4 rounded border-slate-300 text-[#007aff]" />
                <span className={cn(gates[k] && "text-slate-500 line-through")}>{GATE_LABELS[k]}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-slate-900">2. Site Execution &amp; Commissioning Checklist</h3>
            {canUpdate && list.length === 0 && (
              <button type="button" onClick={() => { setList(DEFAULT_SOLAR_STEPS.map((label) => ({ label, done: false }))); setDirty(true); }} className="text-[11.5px] font-medium text-[#007aff] hover:underline">
                Load standard steps
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {list.map((c, i) => (
              <div key={i} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                  <input type="checkbox" disabled={!canUpdate} checked={c.done} onChange={(e) => { setList(list.map((x, n) => (n === i ? { ...x, done: e.target.checked } : x))); setDirty(true); }} className="h-4 w-4 rounded border-slate-300 text-[#007aff]" />
                  <span className={cn(c.done ? "text-slate-500 line-through" : "text-slate-800")}>{c.label}</span>
                </label>
                {canUpdate && <button type="button" aria-label="Remove item" onClick={() => { setList(list.filter((_, n) => n !== i)); setDirty(true); }} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>}
              </div>
            ))}
          </div>
          {canUpdate && (
            <div className="flex items-center gap-2 pt-1">
              <Input value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem())} placeholder="Add custom checklist step..." className="h-9 flex-1 border-slate-300 bg-white text-[13px]" />
              <ERPButton className="h-9" variant="secondary" icon={Plus} onClick={addItem}>Add</ERPButton>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <label className="mb-1.5 block text-[12px] font-medium text-slate-600">Site Notes / Inverter Serial / Handover Remarks</label>
        <textarea rows={2} disabled={!canUpdate} value={notes} onChange={(e) => { setNotes(e.target.value); setDirty(true); }} placeholder="Add earthing values, inverter serial numbers, or site remarks..." className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15 disabled:bg-slate-50" />
      </section>
    </div>
  );
}

/** Direct inline Installation & Commissioning checklist for a single Project. */
export function ProjectInstallationTab({ projectId, canCreate, canUpdate }: { projectId: string; canCreate: boolean; canUpdate: boolean }) {
  const { data, loading, refresh } = useList<InstallationRecord>("/api/installations", { projectId, pageSize: 10 });
  const [starting, setStarting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const row = data?.items[0];

  const startInstallation = async () => {
    setStarting(true);
    setErr(null);
    try {
      await api("/api/installations", { method: "POST", json: { projectId, title: "Site Installation & Commissioning", status: "scheduled", checklist: DEFAULT_SOLAR_STEPS.map((label) => ({ label, done: false })) } });
      refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start installation");
    } finally {
      setStarting(false);
    }
  };

  if (loading && !data) return <Skeleton className="h-56 w-full rounded-xl" />;
  if (!row) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        {err && <FormAlert message={err} />}
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-[#007aff]"><HardHat className="h-5 w-5" /></div>
        <div className="space-y-1">
          <h3 className="text-[14px] font-semibold text-slate-900">Installation Checklist Not Started</h3>
          <p className="max-w-md text-[12.5px] text-slate-500">Start the standard solar readiness &amp; commissioning checklist for this project — you can also add custom steps anytime.</p>
        </div>
        {canCreate && <ERPButton icon={CheckCircle2} loading={starting} onClick={() => void startInstallation()}>Start Installation Checklist</ERPButton>}
      </div>
    );
  }
  return <InstallationEditor key={row.id} row={row} canUpdate={canUpdate} onSaved={refresh} />;
}
