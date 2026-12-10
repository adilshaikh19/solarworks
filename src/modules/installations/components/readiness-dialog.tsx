"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api-client";
import { humanize } from "@/lib/format";
import { READINESS_KEYS, type ChecklistItem, type Readiness } from "../schema";

type Props = { id: string; title: string; readiness: Readiness; checklist: ChecklistItem[]; onClose: () => void; onSaved: () => void };

const GATE_LABELS: Record<(typeof READINESS_KEYS)[number], string> = {
  permitReady: "Permits ready", materialReady: "Material ready", paymentMilestoneReady: "Payment milestone received",
  siteReady: "Site ready", safetyBriefingDone: "Safety briefing done",
};

/** Tick the five readiness gates and manage the free-form checklist of a work order. */
export function ReadinessDialog({ id, title, readiness: initial, checklist: initialList, onClose, onSaved }: Props) {
  const [gates, setGates] = useState(initial);
  const [list, setList] = useState(initialList);
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const add = () => { if (label.trim()) { setList([...list, { label: label.trim(), done: false }]); setLabel(""); } };
  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await api(`/api/installations/${id}`, { method: "PATCH", json: { readiness: gates, checklist: list } });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{title}: Readiness</DialogTitle></DialogHeader>
        <FormAlert message={error} />
        <div className="space-y-2">
          {READINESS_KEYS.map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-700">
              <input type="checkbox" checked={gates[k]} onChange={(e) => setGates({ ...gates, [k]: e.target.checked })} /> {GATE_LABELS[k] ?? humanize(k)}
            </label>
          ))}
        </div>
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Checklist</p>
          {list.map((c, i) => (
            <div key={i} className="flex items-center justify-between gap-2 text-[13px]">
              <label className="flex items-center gap-2"><input type="checkbox" checked={c.done} onChange={(e) => setList(list.map((x, n) => (n === i ? { ...x, done: e.target.checked } : x)))} /> {c.label}</label>
              <button type="button" onClick={() => setList(list.filter((_, n) => n !== i))} className="p-1 text-slate-400 hover:text-rose-500" title="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          <div className="flex gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} placeholder="Add checklist item" className="h-9 flex-1 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#007aff] focus:outline-none" />
            <ERPButton variant="secondary" icon={Plus} onClick={add}>Add</ERPButton>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <ERPButton variant="secondary" onClick={onClose}>Cancel</ERPButton>
          <ERPButton loading={saving} onClick={() => void save()}>Save</ERPButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
