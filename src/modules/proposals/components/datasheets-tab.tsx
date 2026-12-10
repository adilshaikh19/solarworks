"use client";

import { ExternalLink, FileText, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { COMPONENT_TYPES } from "../datasheet-types";
import type { EditorProps } from "./types";
import { Card, FIELD, SMALL_BUTTON } from "./ui";

/** Component datasheets and certificates; each one becomes a page in the printed proposal. */
export function DatasheetsTab({ proposalId, draft, setConfig }: EditorProps) {
  const sheets = draft.config.datasheets ?? [];
  const [type, setType] = useState(COMPONENT_TYPES[0]!);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const url = (id: string) => `/api/proposals/${proposalId}/datasheets/${id}`;

  const run = async (task: () => Promise<typeof sheets>) => {
    setBusy(true);
    setError(null);
    try { setConfig({ datasheets: await task() }); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  };
  const upload = (file: File) => run(() => {
    const form = new FormData();
    form.set("file", file);
    form.set("componentType", type);
    return api<typeof sheets>(`/api/proposals/${proposalId}/datasheets`, { method: "POST", form });
  });

  return (
    <Card title="Component Datasheets & Certificates">
      <FormAlert message={error} />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Component
          <select value={type} onChange={(e) => setType(e.target.value)} className={`${FIELD} mt-1 block p-2 text-[12px]`}>{COMPONENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <input ref={input} type="file" hidden accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
        <button type="button" disabled={busy} className={SMALL_BUTTON} onClick={() => input.current?.click()}><Upload className="h-3.5 w-3.5" /> {busy ? "Working…" : "Upload File"}</button>
        <span className="text-[11px] text-slate-500">PDF or image, up to 8 MB. Images print as pages; PDFs print as a reference page.</span>
      </div>
      <div className="divide-y divide-slate-100 rounded-md border border-slate-200 bg-white">
        {sheets.length === 0 && <p className="py-6 text-center text-[12px] text-slate-400">No datasheets attached yet.</p>}
        {sheets.map((s) => (
          <div key={s.id} className="flex items-center gap-3 px-3 py-2 text-[12px]">
            <FileText className="h-4 w-4 shrink-0 text-blue-600" />
            <div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-800">{s.name}</p><p className="text-[11px] text-slate-500">{s.componentType} · {(s.size / 1024).toFixed(0)} KB</p></div>
            <a href={url(s.id)} target="_blank" rel="noreferrer" aria-label="Open" className="text-slate-400 hover:text-[#007aff]"><ExternalLink className="h-4 w-4" /></a>
            <button type="button" aria-label="Remove" disabled={busy} onClick={() => void run(() => api<typeof sheets>(url(s.id), { method: "DELETE" }))}><Trash2 className="h-4 w-4 text-slate-400 hover:text-red-500" /></button>
          </div>
        ))}
      </div>
    </Card>
  );
}
