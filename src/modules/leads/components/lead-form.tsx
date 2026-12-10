"use client";

import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import { useSubmit } from "@/lib/use-submit";
import { useAssigneeOptions } from "../../contacts/components/use-assignees";
import type { FieldDef } from "../../contacts/types";
import { LEAD_SECTIONS, type LeadRow } from "./lead-config";

type Props = {
  lead?: LeadRow | null;
  onCancel: () => void;
  onSaved: () => void;
  onDirtyChange?: (dirty: boolean) => void;
};

const FIELD_CLASS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs focus-visible:border-[#007aff] focus-visible:ring-[#007aff]/20 sm:h-9 sm:text-[13px]";
const SELECT_CLASS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs hover:border-slate-400 hover:bg-white sm:h-9 sm:text-[13px]";
const TEXTAREA_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15";

function initialSelects(lead?: LeadRow | null): Record<string, string> {
  if (!lead) return {};
  const raw = lead as unknown as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const s of LEAD_SECTIONS) {
    for (const f of s.fields) {
      if ((f.options || f.masterCategory) && raw[f.name] !== null && raw[f.name] !== undefined) {
        out[f.name] = String(raw[f.name]);
      }
    }
  }
  if (lead.assignedTo) out.assignedTo = lead.assignedTo;
  return out;
}

function defaultInputValue(lead: LeadRow | null | undefined, f: FieldDef): string {
  if (!lead) return "";
  const val = (lead as unknown as Record<string, unknown>)[f.name];
  if (val === null || val === undefined) return "";
  if (f.type === "date") return String(val).slice(0, 10);
  return String(val);
}

/** Sectioned Create/Edit Lead form using shared Input, ERPSelect, MasterSelect, and ERPButton. */
export function LeadForm({ lead, onCancel, onSaved, onDirtyChange }: Props) {
  const [picked, setPicked] = useState<Record<string, string>>(() => initialSelects(lead));
  const assignees = useAssigneeOptions();
  const markDirty = () => onDirtyChange?.(true);

  const sections = LEAD_SECTIONS.map((sec) => ({
    ...sec,
    fields: sec.includeAssignee ? [...sec.fields, { name: "assignedTo", label: "Assigned To", options: assignees }] : sec.fields,
  }));
  const selects = sections.flatMap((s) => s.fields).filter((f) => f.options || f.masterCategory);

  const { submit, pending, error } = useSubmit(async (values) => {
    const chosen = Object.fromEntries(selects.map((f) => [f.name, picked[f.name]]).filter(([, v]) => v !== undefined && v !== ""));
    const typed = lead ? values : Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
    await api(lead ? `/api/leads/${lead.id}` : "/api/leads", {
      method: lead ? "PATCH" : "POST",
      json: { ...typed, ...chosen },
    });
    onSaved();
  });

  function renderField(f: FieldDef) {
    if (f.masterCategory) {
      return (
        <MasterSelect
          category={f.masterCategory}
          value={picked[f.name] ?? ""}
          parentName={f.masterParentField ? picked[f.masterParentField] : undefined}
          className={SELECT_CLASS}
          onChange={(v) => {
            markDirty();
            setPicked((p) => ({
              ...p,
              [f.name]: v,
              ...(f.name === "state" && p.state !== v ? { city: "" } : {}),
            }));
          }}
        />
      );
    }
    if (f.options) {
      return (
        <ERPSelect
          value={picked[f.name] ?? ""}
          options={f.options}
          className={SELECT_CLASS}
          onChange={(v) => {
            markDirty();
            setPicked((p) => ({ ...p, [f.name]: v }));
          }}
        />
      );
    }
    if (f.type === "textarea") {
      return <textarea id={f.name} name={f.name} rows={3} defaultValue={defaultInputValue(lead, f)} className={TEXTAREA_CLASS} />;
    }
    return (
      <Input
        id={f.name}
        name={f.name}
        type={f.type ?? "text"}
        step={f.type === "number" ? "any" : undefined}
        required={f.required}
        defaultValue={defaultInputValue(lead, f)}
        className={FIELD_CLASS}
      />
    );
  }

  return (
    <form onSubmit={submit} onChange={markDirty} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4 sm:space-y-6 sm:px-8 sm:py-5">
        <FormAlert message={error} />
        {sections.map((section) => (
          <section key={section.title} className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 sm:p-5">
            <div className="mb-4 border-b border-slate-200/80 pb-2.5">
              <h2 className="text-[14px] font-semibold text-slate-900">{section.title}</h2>
              <p className="text-[12px] text-slate-500">{section.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {section.fields.map((f) => (
                <div
                  key={f.name}
                  className={f.type === "textarea" ? "space-y-1.5 sm:col-span-2 lg:col-span-3 xl:col-span-4" : "space-y-1.5"}
                >
                  <Label htmlFor={f.name} className="text-[12px] font-semibold text-slate-700">
                    {f.label}
                    {f.required && <span className="ml-0.5 text-red-500">*</span>}
                  </Label>
                  {renderField(f)}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-3 sm:px-8">
        <ERPButton variant="outline" disabled={pending} onClick={onCancel} className="flex-1 sm:flex-none">
          Cancel
        </ERPButton>
        <ERPButton type="submit" loading={pending} className="flex-1 sm:flex-none">
          {lead ? "Save Changes" : "Create Lead"}
        </ERPButton>
      </div>
    </form>
  );
}
