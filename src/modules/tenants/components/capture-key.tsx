"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";

/** Website lead-capture key: generate once, paste into the website form. The key is shown only right after generating. */
export function CaptureKey() {
  const status = useResource<{ configured: boolean }>("/api/capture-key");
  const [key, setKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    if (status.data?.configured && !window.confirm("This replaces the current key. The old one stops working immediately.")) return;
    setError(null);
    try { setKey((await api<{ key: string }>("/api/capture-key", { method: "POST" })).key); status.refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
  };

  return (
    <section className="space-y-3">
      <h2 className="border-b border-slate-100 pb-2 text-[14px] font-semibold text-slate-800">Website Lead Capture</h2>
      <FormAlert message={error} />
      <p className="text-[12px] text-slate-500">Post a form from your website to <code className="rounded bg-slate-100 px-1">/api/public/leads</code> with the header <code className="rounded bg-slate-100 px-1">X-API-Key</code>. New leads arrive as source “website”, assigned to the first admin.</p>
      <div className="flex items-center gap-3">
        <ERPButton variant="secondary" icon={KeyRound} onClick={() => void generate()}>{status.data?.configured ? "Regenerate key" : "Generate key"}</ERPButton>
        <span className="text-[12px] text-slate-500">{status.data?.configured ? "A key is active." : "No key yet."}</span>
      </div>
      {key && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12px]">
          <p className="font-semibold text-amber-800">Copy this now. It will not be shown again.</p>
          <code className="mt-1 block break-all font-mono text-[12px] text-slate-900">{key}</code>
          <pre className="mt-2 overflow-x-auto rounded bg-white p-2 text-[11px] text-slate-700">{`fetch("${typeof window === "undefined" ? "" : window.location.origin}/api/public/leads", {\n  method: "POST",\n  headers: { "Content-Type": "application/json", "X-API-Key": "<key>" },\n  body: JSON.stringify({ name, phone, email, city }),\n});`}</pre>
        </div>
      )}
    </section>
  );
}
