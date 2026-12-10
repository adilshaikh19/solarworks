"use client";

import { Plus, Trash2 } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { useResource } from "@/lib/use-resource";
import { formatCurrency } from "@/lib/utils";
import { poTotals } from "../calc";

export type DraftLine = { itemId: string; quantity: string; unitPrice: string; taxPercent: string };
export const blankLine = (): DraftLine => ({ itemId: "", quantity: "1", unitPrice: "", taxPercent: "18" });
export const toPayload = (lines: DraftLine[]) => lines.map((l) => ({ itemId: l.itemId, quantity: Number(l.quantity) || 0, unitPrice: Number(l.unitPrice) || 0, taxPercent: Number(l.taxPercent) || 0 }));

const CELL = "h-8 w-full rounded border border-slate-200 bg-white px-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-[#007aff]";
type StockItem = { id: string; name: string; sku: string; costPrice: number };

/** Lines of a purchase order: pick a catalog item, quantity, price, tax. */
export function PoLinesEditor({ lines, shipping, onChange }: { lines: DraftLine[]; shipping: number; onChange: (l: DraftLine[]) => void }) {
  const items = useResource<{ items: StockItem[] }>("/api/inventory?status=active&pageSize=100");
  const list = items.data?.items ?? [];
  const set = (i: number, patch: Partial<DraftLine>) => onChange(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  const pick = (i: number, id: string) => set(i, { itemId: id, unitPrice: String(list.find((x) => x.id === id)?.costPrice ?? "") });
  const total = poTotals(toPayload(lines), shipping).grandTotal;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-[560px] w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2.5">Item</th><th className="w-20 px-3 py-2.5">Qty</th><th className="w-28 px-3 py-2.5">Unit Price</th><th className="w-20 px-3 py-2.5">Tax %</th><th className="w-12 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12px]">
            {lines.map((l, i) => (
              <tr key={i}>
                <td className="px-3 py-2"><ERPSelect searchable value={l.itemId} onChange={(v) => pick(i, v)} placeholder="Select item" options={list.map((x) => ({ value: x.id, label: `${x.name} (${x.sku})` }))} /></td>
                {(["quantity", "unitPrice", "taxPercent"] as const).map((k) => (
                  <td key={k} className="px-3 py-2"><input type="number" min="0" step="any" value={l[k]} onChange={(e) => set(i, { [k]: e.target.value })} className={CELL} /></td>
                ))}
                <td className="px-3 py-2 text-right">
                  <button type="button" disabled={lines.length <= 1} onClick={() => onChange(lines.filter((_, n) => n !== i))} className="p-1.5 text-slate-400 hover:text-rose-500 disabled:opacity-30" title="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between">
        <ERPButton variant="secondary" icon={Plus} onClick={() => onChange([...lines, blankLine()])}>Add Item</ERPButton>
        <div className="text-[13px] font-semibold text-slate-700">Total: <span className="text-[15px] font-bold text-slate-900">{formatCurrency(total)}</span></div>
      </div>
    </div>
  );
}
