"use client";

import { ArrowLeft, Ban, PackageCheck, Pencil, Printer, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { PageLoader } from "@/components/common/page-loader";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CreatePoDialog } from "./create-po-dialog";
import type { PoRow } from "./types";

const TH = "px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500";

export function PoDetail({ id, canUpdate, canDelete }: { id: string; canUpdate: boolean; canDelete: boolean }) {
  const router = useRouter();
  const from = useSearchParams().get("from");
  const backHref = from && from.startsWith("/dashboard") ? from : "/dashboard/purchase-orders";
  const res = useResource<PoRow>(`/api/purchase-orders/${id}`);
  const [receive, setReceive] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const po = res.data;
  if (!po) return <PageLoader error={res.error} />;

  const run = async (task: () => Promise<unknown>, after: () => void = res.refresh) => {
    setBusy(true);
    setFailure(null);
    try { await task(); after(); } catch (e) { setFailure(e instanceof Error ? e.message : "Something went wrong"); } finally { setBusy(false); }
  };
  const post = (path: string, json?: unknown) => run(() => api(`/api/purchase-orders/${id}/${path}`, { method: "POST", json }));
  const receiving = po.status === "issued" || po.status === "partially_received";
  const lines = Object.entries(receive).filter(([, q]) => Number(q) > 0).map(([index, q]) => ({ index: Number(index), quantity: Number(q) }));
  const totals: [string, number][] = [["Sub Total", po.subTotal], ["Tax", po.taxTotal], ["Shipping", po.shipping]];

  return (
    <div className="-m-4 min-h-screen bg-white p-3 text-[13px] sm:p-5 lg:-m-6 lg:p-6">
      <header className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <Link href={backHref} title="Back" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 shadow-xs hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[18px] font-semibold tracking-tight text-slate-900">{po.number}</h1>
              <StatusBadge status={po.status} />
            </div>
            <p className="text-[12px] text-slate-500">{po.vendorName} • Created {formatDate(po.createdAt)}{po.expectedDate && ` • Expected ${formatDate(po.expectedDate)}`}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/print/purchase-orders/${id}`} target="_blank"><ERPButton variant="secondary" icon={Printer}>Print</ERPButton></Link>
          {canUpdate && po.status === "draft" && <ERPButton variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit</ERPButton>}
          {canUpdate && po.status === "draft" && <ERPButton icon={Send} loading={busy} onClick={() => void post("issue")}>Issue PO</ERPButton>}
          {canUpdate && (po.status === "draft" || po.status === "issued") && <ERPButton variant="secondary" icon={Ban} loading={busy} onClick={() => window.confirm("Cancel this purchase order?") && void post("cancel")}>Cancel</ERPButton>}
          {canDelete && po.status === "draft" && <ERPButton variant="danger" icon={Trash2} loading={busy} onClick={() => window.confirm("Delete this draft?") && void run(() => api(`/api/purchase-orders/${id}`, { method: "DELETE" }), () => router.push(backHref))}>Delete</ERPButton>}
        </div>
      </header>
      <FormAlert message={failure} />
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-[640px] w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className={TH}>Item</th><th className={`${TH} text-right`}>Ordered</th><th className={`${TH} text-right`}>Received</th>
              <th className={`${TH} text-right`}>Unit Price</th><th className={`${TH} text-right`}>Tax</th><th className={`${TH} text-right`}>Total</th>
              {receiving && canUpdate && <th className={`${TH} w-28`}>Receive now</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {po.items.map((l, i) => (
              <tr key={i}>
                <td className="px-4 py-3 font-medium text-slate-800">{l.description}</td>
                <td className="px-4 py-3 text-right">{l.quantity} {l.unit}</td>
                <td className="px-4 py-3 text-right text-emerald-600">{l.receivedQty}</td>
                <td className="px-4 py-3 text-right">{formatCurrency(l.unitPrice)}</td>
                <td className="px-4 py-3 text-right">{l.taxPercent}%</td>
                <td className="px-4 py-3 text-right font-semibold">{formatCurrency(l.lineTotal)}</td>
                {receiving && canUpdate && (
                  <td className="px-4 py-2">
                    <input type="number" min="0" step="any" max={l.quantity - l.receivedQty} disabled={l.receivedQty >= l.quantity} value={receive[i] ?? ""} onChange={(e) => setReceive((r) => ({ ...r, [i]: e.target.value }))} className="h-8 w-full rounded border border-slate-200 px-2 text-[12px] disabled:bg-slate-50" />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot className="text-[13px]">
            {totals.map(([k, v]) => <tr key={k}><td colSpan={5} className="px-4 py-1.5 text-right text-slate-500">{k}</td><td className="px-4 py-1.5 text-right">{formatCurrency(v)}</td></tr>)}
            <tr className="border-t border-slate-200 bg-slate-50/50 font-bold"><td colSpan={5} className="px-4 py-3 text-right">Grand Total</td><td className="px-4 py-3 text-right text-[14px]">{formatCurrency(po.grandTotal)}</td></tr>
          </tfoot>
        </table>
      </div>
      {receiving && canUpdate && (
        <div className="mt-4 flex justify-end">
          <ERPButton icon={PackageCheck} loading={busy} disabled={lines.length === 0} onClick={() => void run(() => api(`/api/purchase-orders/${id}/receive`, { method: "POST", json: { lines } }), () => { setReceive({}); res.refresh(); })}>Receive Goods</ERPButton>
        </div>
      )}
      {editing && <CreatePoDialog po={po} onClose={() => setEditing(false)} onCreated={() => { setEditing(false); res.refresh(); }} />}
      {po.notes && <p className="mt-4 text-[12px] text-slate-600"><span className="font-semibold">Notes:</span> {po.notes}</p>}
    </div>
  );
}
