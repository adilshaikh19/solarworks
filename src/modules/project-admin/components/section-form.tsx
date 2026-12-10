"use client";

import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import type { MasterCategory } from "@/modules/masters/constants";

export type Field = { name: string; label: string; type?: "text" | "number" | "date" | "select"; options?: readonly string[]; masterCategory?: MasterCategory; wide?: boolean };
const INPUT = "h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-[13px] focus:border-[#007aff] focus:outline-none focus:ring-1 focus:ring-[#007aff] disabled:bg-slate-50";
const LABEL = "text-[11px] font-semibold uppercase tracking-wider text-slate-500";

type Props = {
  projectId: string;
  section: "insurance" | "loan" | "subsidy";
  title: string;
  values: Record<string, unknown>;
  fields: Field[];
  /** Name of the on/off flag that hides the other fields (e.g. `required`). */
  toggle?: { name: string; label: string };
  /** Checkbox list stored under `checklist`. */
  checklist?: readonly (readonly [string, string])[];
  canUpdate: boolean;
  onSaved: () => void;
  banner?: React.ReactNode;
};

/** One project-details card (insurance, loan or subsidy): a form that saves its section. */
export function SectionForm({ projectId, section, title, values, fields, toggle, checklist, canUpdate, onSaved, banner }: Props) {
  const [form, setForm] = useState<Record<string, unknown>>(values);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const set = (name: string, v: unknown) => { setForm((f) => ({ ...f, [name]: v })); setState("idle"); };
  const on = toggle ? Boolean(form[toggle.name]) : true;
  const done = (form.checklist ?? {}) as Record<string, boolean>;

  async function save() {
    setState("saving");
    setError(null);
    try { await api(`/api/projects/${projectId}/admin`, { method: "PUT", json: { section, values: form } }); setState("saved"); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); setState("idle"); }
  }

  return (
    <div className="space-y-4 rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-[13px] font-bold uppercase tracking-wide text-slate-800">{title}</h3>
        {banner}
      </div>
      <FormAlert message={error} />
      {toggle && (
        <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-700">
          <input type="checkbox" disabled={!canUpdate} checked={on} onChange={(e) => set(toggle.name, e.target.checked)} className="h-4 w-4 accent-[#007aff]" /> {toggle.label}
        </label>
      )}
      {on && (
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.name} className={`space-y-1 ${f.wide ? "sm:col-span-2" : ""}`}>
              <label className={LABEL}>{f.label}</label>
              {f.masterCategory ? (
                <MasterSelect category={f.masterCategory} disabled={!canUpdate} value={String(form[f.name] ?? "")} onChange={(v) => set(f.name, v)} className="h-9 border-slate-200 bg-white" />
              ) : f.type === "select" ? (
                <select disabled={!canUpdate} value={String(form[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={INPUT}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              ) : (
                <input disabled={!canUpdate} type={f.type ?? "text"} min={f.type === "number" ? 0 : undefined} step="any" value={String(form[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={INPUT} />
              )}
            </div>
          ))}
          {checklist && (
            <div className="space-y-2 sm:col-span-2">
              <p className={LABEL}>Checklist ({checklist.filter(([k]) => done[k]).length}/{checklist.length})</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {checklist.map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-[12px] text-slate-700">
                    <input type="checkbox" disabled={!canUpdate} checked={Boolean(done[key])} onChange={(e) => set("checklist", { ...done, [key]: e.target.checked })} className="h-4 w-4 accent-[#007aff]" /> {label}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {canUpdate && (
        <div className="flex items-center gap-3">
          <ERPButton loading={state === "saving"} onClick={() => void save()}>Save</ERPButton>
          {state === "saved" && <span className="text-[12px] font-semibold text-emerald-600">Saved ✓</span>}
        </div>
      )}
    </div>
  );
}
