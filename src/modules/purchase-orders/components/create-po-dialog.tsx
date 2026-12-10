"use client";

import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import { blankLine, PoLinesEditor, toPayload, type DraftLine } from "./po-lines-editor";
import type { PoRow } from "./types";

const FIELD = "h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-[13px] focus:border-[#007aff] focus:outline-none focus:ring-1 focus:ring-[#007aff]";
const LABEL = "text-[11px] font-semibold uppercase tracking-wider text-slate-500";
type Named = { items: { id: string; name: string }[] };

/** 95dvh blurred bottom drawer to create a purchase order or edit a draft. */
export function CreatePoDialog({ po: existing, onClose, onCreated }: { po?: PoRow; onClose: () => void; onCreated: (id: string) => void }) {
  const vendors = useResource<Named>("/api/vendors?status=active&pageSize=100");
  const projects = useResource<Named>("/api/projects?pageSize=100");
  const [vendorId, setVendorId] = useState(existing?.vendorId ?? "");
  const [projectId, setProjectId] = useState(existing?.projectId ?? "");
  const [shipping, setShipping] = useState(String(existing?.shipping ?? 0));
  const [lines, setLines] = useState<DraftLine[]>(existing ? existing.items.map((l) => ({ itemId: l.itemId, quantity: String(l.quantity), unitPrice: String(l.unitPrice), taxPercent: String(l.taxPercent) })) : [blankLine()]);
  const options = (r?: Named) => (r?.items ?? []).map((x) => ({ value: x.id, label: x.name }));

  const { submit, pending, error } = useSubmit(async (v) => {
    if (!vendorId) throw new Error("Pick a vendor");
    if (lines.some((l) => !l.itemId)) throw new Error("Pick an item on every line");
    const po = await api<{ id: string }>(existing ? `/api/purchase-orders/${existing.id}` : "/api/purchase-orders", {
      method: existing ? "PATCH" : "POST",
      json: { ...(existing ? {} : { vendorId }), projectId: projectId || undefined, shipping: Number(shipping) || 0, expectedDate: v.expectedDate || undefined, notes: v.notes || undefined, items: toPayload(lines) },
    });
    onCreated(po.id);
  });

  return (
    <Sheet open onOpenChange={(open) => !open && !pending && onClose()}>
      <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
        <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <ShoppingCart className="h-4 w-4 text-[#007aff]" />
            <span>{existing ? `Edit ${existing.number}` : "New Purchase Order"}</span>
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-2.5 sm:p-3.5">
            <FormAlert message={error} />

            <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1"><label className={LABEL}>Vendor</label><ERPSelect searchable disabled={!!existing} value={vendorId} onChange={setVendorId} placeholder="Select vendor" options={options(vendors.data)} className="h-9 border-slate-300 bg-white" /></div>
                <div className="space-y-1"><label className={LABEL}>Project (optional)</label><ERPSelect searchable value={projectId} onChange={setProjectId} placeholder="None" options={[{ value: "", label: "None" }, ...options(projects.data)]} className="h-9 border-slate-300 bg-white" /></div>
                <div className="space-y-1"><label className={LABEL}>Expected Delivery</label><input name="expectedDate" type="date" defaultValue={existing?.expectedDate ?? ""} className={FIELD} /></div>
                <div className="space-y-1"><label className={LABEL}>Shipping (₹)</label><input type="number" min="0" step="any" value={shipping} onChange={(e) => setShipping(e.target.value)} className={FIELD} /></div>
                <div className="space-y-1 sm:col-span-2 lg:col-span-4"><label className={LABEL}>Notes</label><input name="notes" defaultValue={existing?.notes ?? ""} className={FIELD} placeholder="Optional delivery or payment terms..." /></div>
              </div>
            </section>

            <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <h3 className="text-[13px] font-semibold text-slate-900">Order Line Items</h3>
              <PoLinesEditor lines={lines} shipping={Number(shipping) || 0} onChange={setLines} />
            </section>
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">
            <ERPButton variant="secondary" onClick={onClose} disabled={pending}>Cancel</ERPButton>
            <ERPButton type="submit" loading={pending}>{existing ? "Save Changes" : "Create Draft"}</ERPButton>
          </footer>
        </form>
      </SheetContent>
    </Sheet>
  );
}
