"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useResource } from "@/lib/use-resource";
import { ALLOWED_TYPES } from "../constants";

const ACCEPT = Object.keys(ALLOWED_TYPES).map((ext) => `.${ext}`).join(",");
type EntityType = "project" | "customer" | "lead";

const ENDPOINTS: Record<EntityType, string> = {
  project: "/api/projects?pageSize=100",
  customer: "/api/customers?pageSize=100",
  lead: "/api/leads?pageSize=100",
};

/** 95dvh bottom drawer to upload a document directly into the Documents Vault. */
export function UploadVaultDrawer({ onClose, onUploaded }: { onClose: () => void; onUploaded: () => void }) {
  const [entityType, setEntityType] = useState<EntityType>("project");
  const [entityId, setEntityId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const records = useResource<{ items: { id: string; name: string }[] }>(ENDPOINTS[entityType]);
  const options = (records.data?.items ?? []).map((r) => ({ value: r.id, label: r.name }));

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityId) return setError("Select a linked record first");
    if (!file) return setError("Choose a file to upload");
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(`/api/files?entityType=${entityType}&entityId=${entityId}`, { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { error?: { message: string } } | null;
      if (!res.ok) throw new Error(json?.error?.message ?? "Upload failed");
      onUploaded();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open onOpenChange={(o) => !o && !busy && onClose()}>
      <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 focus:outline-none data-[side=bottom]:h-[95dvh]">
        <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-[#007aff]">
              <Upload className="h-4 w-4" />
            </span>
            <span>Upload Document</span>
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleUpload} className="flex min-h-0 flex-1 flex-col bg-white">
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8">
            <div className="space-y-4">
              {error && <FormAlert message={error} />}
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:grid-cols-2 sm:p-5">
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-semibold text-slate-700">Linked Module</Label>
                  <ERPSelect
                    value={entityType}
                    onChange={(v) => { setEntityType(v as EntityType); setEntityId(""); }}
                    options={[
                      { value: "project", label: "Project" },
                      { value: "customer", label: "Customer" },
                      { value: "lead", label: "Lead" },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-semibold text-slate-700">
                    Select Record <span className="text-red-500">*</span>
                  </Label>
                  <ERPSelect
                    value={entityId}
                    onChange={setEntityId}
                    placeholder={`Choose ${entityType}...`}
                    options={options}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/30 p-8 text-center">
                <Upload className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2.5 text-[13.5px] font-semibold text-slate-800">{file ? file.name : "Choose a document to upload"}</p>
                <p className="mt-1 text-[12px] text-slate-500">PDF, PNG, JPG, WEBP, Word, Excel, or CSV (max 10 MB)</p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-medium text-slate-700 shadow-2xs hover:bg-slate-50">
                  <span>{file ? "Change File" : "Browse File"}</span>
                  <input type="file" accept={ACCEPT} className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </label>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3.5">
            <ERPButton type="button" variant="secondary" onClick={onClose} disabled={busy}>Cancel</ERPButton>
            <ERPButton type="submit" loading={busy}>Upload Document</ERPButton>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
