"use client";

import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api-client";
import { humanize } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import { formatDate } from "@/lib/utils";
import { MOVEMENT_TYPES } from "../constants";
import type { Item, Movement } from "./types";

const LABEL = "text-[11px] font-semibold uppercase tracking-wider text-slate-500";
const FIELD = "h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-[13px] focus:border-[#007aff] focus:outline-none focus:ring-1 focus:ring-[#007aff]";
const TYPES = MOVEMENT_TYPES.map((v) => ({ value: v, label: v === "in" ? "Stock In" : v === "out" ? "Stock Out" : "Adjust (set count)" }));

/** Move stock for one item and see its recent history. */
export function StockDialog({ item, canMove, onClose, onChanged }: { item: Item; canMove: boolean; onClose: () => void; onChanged: () => void }) {
  const [type, setType] = useState("in");
  const history = useResource<Movement[]>(`/api/inventory/${item.id}/movements`);
  const { submit, pending, error } = useSubmit(async (v, form) => {
    await api(`/api/inventory/${item.id}/movements`, { method: "POST", json: { type, quantity: v.quantity, reason: v.reason || undefined } });
    form.reset();
    history.refresh();
    onChanged();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{item.name} <span className="font-mono text-[12px] text-slate-400">{item.sku}</span></DialogTitle>
        </DialogHeader>
        {canMove && (
          <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 p-3">
            <FormAlert message={error} />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><label className={LABEL}>Movement</label><ERPSelect value={type} onChange={setType} options={TYPES} /></div>
              <div className="space-y-1"><label className={LABEL}>{type === "adjustment" ? "New count" : "Quantity"} ({item.unit})</label><input name="quantity" type="number" step="any" min="0" required className={FIELD} /></div>
            </div>
            <div className="space-y-1"><label className={LABEL}>Reason</label><input name="reason" placeholder="Optional" className={FIELD} /></div>
            <ERPButton type="submit" loading={pending}>Record Movement</ERPButton>
          </form>
        )}
        <div className="max-h-[260px] divide-y divide-slate-100 overflow-y-auto text-[12px]">
          {(history.data ?? []).length === 0 && <p className="py-6 text-center italic text-slate-400">No stock movements yet.</p>}
          {(history.data ?? []).map((m) => (
            <div key={m.id} className="flex items-center justify-between py-2">
              <div>
                <span className="font-semibold text-slate-800">{humanize(m.type)} {m.quantity}</span>
                <span className="ml-2 text-slate-400">{m.previousStock} → {m.newStock}</span>
                {m.reason && <p className="text-[11px] text-slate-500">{m.reason}</p>}
              </div>
              <span className="text-[11px] text-slate-400">{formatDate(m.createdAt)}</span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
