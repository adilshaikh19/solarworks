"use client";

import { ImageUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { ApiError } from "@/lib/api-client";
import type { BrandingKind } from "../branding";

export type BrandingFlags = Record<BrandingKind, boolean>;

const SLOTS: [BrandingKind, string, string][] = [
  ["logo", "Company Logo", "Shown on invoices and proposals"],
  ["stamp", "Company Stamp", "Printed on the proposal acceptance page"],
  ["signature", "Authorised Signature", "Printed above the signatory line on invoices"],
];

async function call(kind: BrandingKind, method: "POST" | "DELETE", file?: File) {
  const body = file ? new FormData() : undefined;
  if (body && file) body.set("file", file);
  const res = await fetch(`/api/branding/${kind}`, { method, body });
  if (!res.ok) throw new ApiError((await res.json().catch(() => null))?.error?.message ?? "Upload failed", res.status);
}

/** Upload / replace / remove the three branding images. */
export function BrandingUploads({ flags, onChanged }: { flags: BrandingFlags; onChanged: () => void }) {
  const [busy, setBusy] = useState<BrandingKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // busts the preview cache after a change

  const run = async (kind: BrandingKind, task: () => Promise<void>) => {
    setBusy(kind);
    setError(null);
    try { await task(); setVersion((v) => v + 1); onChanged(); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); } finally { setBusy(null); }
  };

  return (
    <section className="space-y-3">
      <h2 className="border-b border-slate-100 pb-2 text-[14px] font-semibold text-slate-800">Branding</h2>
      <FormAlert message={error} />
      <div className="grid gap-4 sm:grid-cols-3">
        {SLOTS.map(([kind, title, hint]) => (
          <div key={kind} className="space-y-2 rounded-lg border border-slate-200 p-3">
            <p className="text-[12px] font-semibold text-slate-800">{title}</p>
            <div className="flex h-20 items-center justify-center rounded-md bg-slate-50">
              {flags[kind] ? <img src={`/api/branding/${kind}?v=${version}`} alt={title} className="max-h-full max-w-full object-contain" /> : <span className="text-[11px] text-slate-400">Not uploaded</span>}
            </div>
            <p className="text-[11px] text-slate-500">{hint}. PNG, JPEG or WebP, under 1 MB.</p>
            <div className="flex gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-medium text-slate-700 hover:bg-slate-100">
                <ImageUp className="h-3.5 w-3.5" /> {busy === kind ? "Uploading..." : flags[kind] ? "Replace" : "Upload"}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={busy !== null} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void run(kind, () => call(kind, "POST", f)); }} />
              </label>
              {flags[kind] && <ERPButton size="sm" variant="secondary" icon={Trash2} loading={busy === kind} onClick={() => void run(kind, () => call(kind, "DELETE"))} aria-label={`Remove ${title}`} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
