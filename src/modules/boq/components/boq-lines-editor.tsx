"use client";

import { CheckSquare, Plus, Square, Trash2 } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { useResource } from "@/lib/use-resource";
import { cn, formatCurrency } from "@/lib/utils";
import { boqTotals, effectiveCost, orderQuantity } from "../calc";

export type DraftLine = { itemId: string; quantity: string; wastagePercent: string; plannedUnitCost: string; approvedUnitCost: string };
export const blankLine = (): DraftLine => ({ itemId: "", quantity: "1", wastagePercent: "0", plannedUnitCost: "", approvedUnitCost: "0" });
export const toPayload = (lines: DraftLine[]) =>
  lines.map((l) => ({
    itemId: l.itemId,
    quantity: Number(l.quantity) || 0,
    wastagePercent: Number(l.wastagePercent) || 0,
    plannedUnitCost: Number(l.plannedUnitCost) || 0,
    approvedUnitCost: Number(l.approvedUnitCost) || 0,
  }));

type StockItem = { id: string; name: string; sku: string; unit: string; currentStock: number; costPrice: number };
const CELL = "h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-[12px] focus:border-[#007aff] focus:outline-none focus:ring-1 focus:ring-[#007aff] disabled:bg-slate-50";
const NUMBERS = [["quantity", "Qty", "w-20"], ["wastagePercent", "Waste %", "w-20"], ["plannedUnitCost", "Planned ₹", "w-28"], ["approvedUnitCost", "Approved ₹", "w-28"]] as const;

function StockBadge({ item, needed, issued = 0, onPo = 0 }: { item?: StockItem; needed: number; issued?: number; onPo?: number }) {
  if (!item) return <span className="text-[11px] text-slate-400">—</span>;
  const rem = Math.max(0, Math.round((needed - issued) * 100) / 100);
  if (rem === 0) {
    return <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">Issued {issued}/{needed} {item.unit}</span>;
  }
  const ok = item.currentStock >= rem;
  return (
    <div className="flex flex-wrap gap-1">
      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium", ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>
        {item.currentStock} {item.unit} {ok ? "ready" : `· short ${Math.max(0, Math.round((rem - item.currentStock) * 100) / 100)}`}
      </span>
      {issued > 0 && <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">Iss {issued}</span>}
      {onPo > 0 && <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] text-[#007aff]">PO {onPo}</span>}
    </div>
  );
}

type Props = {
  lines: DraftLine[];
  onChange: (l: DraftLine[]) => void;
  readOnly?: boolean;
  selectable?: boolean;
  selected?: number[];
  onToggle?: (idx: number) => void;
  issuedMap?: Map<string, number>;
  openPoMap?: Map<string, number>;
};

/** Responsive BOQ lines editor with live warehouse stock check, line totals, and PO line checklist. */
export function BoqLinesEditor({ lines, onChange, readOnly, selectable, selected = [], onToggle, issuedMap, openPoMap }: Props) {
  const stock = useResource<{ items: StockItem[] }>("/api/inventory?status=active&pageSize=100");
  const list = stock.data?.items ?? [];
  const byId = new Map(list.map((x) => [x.id, x]));
  const set = (i: number, patch: Partial<DraftLine>) => onChange(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  const pick = (i: number, id: string) => set(i, { itemId: id, plannedUnitCost: String(byId.get(id)?.costPrice ?? "") });
  const t = boqTotals(toPayload(lines));
  const opts = list.map((x) => ({ value: x.id, label: `${x.name} (${x.sku}) · ${x.currentStock} ${x.unit}` }));

  return (
    <div className="space-y-3">
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {selectable && <th className="w-10 px-3 py-2.5" />}
              <th className="px-3 py-2.5">Item</th>
              <th className="w-36 px-3 py-2.5">Stock</th>
              {NUMBERS.map(([, label, w]) => <th key={label} className={`${w} px-3 py-2.5`}>{label}</th>)}
              <th className="w-28 px-3 py-2.5 text-right">Line Total</th>
              {!readOnly && <th className="w-10 px-3 py-2.5" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12px]">
            {lines.map((l, i) => {
              const item = byId.get(l.itemId);
              const qty = Number(l.quantity) || 0;
              const waste = Number(l.wastagePercent) || 0;
              const needed = orderQuantity({ quantity: qty, wastagePercent: waste });
              const lineTotal = needed * effectiveCost({ plannedUnitCost: Number(l.plannedUnitCost) || 0, approvedUnitCost: Number(l.approvedUnitCost) || 0 });
              const checked = selected.includes(i);
              return (
                <tr key={i} className={checked ? "bg-blue-50/40" : undefined}>
                  {selectable && (
                    <td className="px-3 py-2">
                      <button type="button" onClick={() => onToggle?.(i)} className="text-slate-500 hover:text-[#007aff]">
                        {checked ? <CheckSquare className="h-4 w-4 text-[#007aff]" /> : <Square className="h-4 w-4" />}
                      </button>
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <ERPSelect searchable disabled={readOnly} value={l.itemId} onChange={(v) => pick(i, v)} placeholder="Select item" options={opts} />
                  </td>
                  <td className="px-3 py-2"><StockBadge item={item} needed={needed} issued={issuedMap?.get(l.itemId)} onPo={openPoMap?.get(l.itemId)} /></td>
                  {NUMBERS.map(([k]) => (
                    <td key={k} className="px-3 py-2">
                      <input type="number" min="0" step="any" disabled={readOnly} value={l[k]} onChange={(e) => set(i, { [k]: e.target.value })} className={CELL} />
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold text-slate-800">{formatCurrency(lineTotal)}</td>
                  {!readOnly && (
                    <td className="px-3 py-2 text-right">
                      <button type="button" aria-label="Remove line" onClick={() => onChange(lines.filter((_, n) => n !== i))} className="text-slate-400 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-2.5 md:hidden">
        {lines.map((l, i) => {
          const item = byId.get(l.itemId);
          const needed = orderQuantity({ quantity: Number(l.quantity) || 0, wastagePercent: Number(l.wastagePercent) || 0 });
          const lineTotal = needed * effectiveCost({ plannedUnitCost: Number(l.plannedUnitCost) || 0, approvedUnitCost: Number(l.approvedUnitCost) || 0 });
          const checked = selected.includes(i);
          return (
            <div key={i} className={cn("space-y-2.5 rounded-xl border border-slate-200 bg-white p-3", checked && "border-[#007aff]/40 bg-blue-50/30")}>
              <div className="flex items-start gap-2">
                {selectable && (
                  <button type="button" onClick={() => onToggle?.(i)} className="mt-2 shrink-0 text-slate-500">
                    {checked ? <CheckSquare className="h-4 w-4 text-[#007aff]" /> : <Square className="h-4 w-4" />}
                  </button>
                )}
                <div className="min-w-0 flex-1">
                  <ERPSelect searchable disabled={readOnly} value={l.itemId} onChange={(v) => pick(i, v)} placeholder="Select item" options={opts} />
                </div>
                {!readOnly && (
                  <button type="button" aria-label="Remove line" onClick={() => onChange(lines.filter((_, n) => n !== i))} className="mt-2 text-slate-400 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between text-[11.5px]">
                <StockBadge item={item} needed={needed} issued={issuedMap?.get(l.itemId)} onPo={openPoMap?.get(l.itemId)} />
                <span className="font-semibold text-slate-900">{formatCurrency(lineTotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {NUMBERS.map(([k, label]) => (
                  <label key={k} className="space-y-1">
                    <span className="block text-[10.5px] font-medium text-slate-500">{label}</span>
                    <input type="number" min="0" step="any" disabled={readOnly} value={l[k]} onChange={(e) => set(i, { [k]: e.target.value })} className={CELL} />
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {readOnly ? <span /> : <ERPButton variant="secondary" size="sm" icon={Plus} onClick={() => onChange([...lines, blankLine()])}>Add Line</ERPButton>}
        <p className="text-right text-[12px] text-slate-600">
          Material {formatCurrency(t.materialCost)} · Wastage {formatCurrency(t.wastageCost)} · <span className="font-bold text-slate-900">Total {formatCurrency(t.totalCost)}</span>
        </p>
      </div>
    </div>
  );
}
