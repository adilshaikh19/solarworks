"use client";

import { Plus, Trash2 } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import { formatCurrency } from "@/lib/utils";
import { gstSplit, invoiceTotals, type TaxMode } from "../calc";

/** Form-side line: numbers stay strings while typing. */
export type DraftLine = { description: string; hsn: string; quantity: string; unitPrice: string; discountPercent: string; taxPercent: string };

export const blankLine = (): DraftLine => ({ description: "", hsn: "", quantity: "1", unitPrice: "", discountPercent: "0", taxPercent: "0" });

const num = (v: string) => Number(v) || 0;
export const toLines = (lines: DraftLine[]) =>
  lines.map((l) => ({
    description: l.description.trim(),
    hsn: l.hsn.trim() || undefined,
    quantity: num(l.quantity),
    unitPrice: num(l.unitPrice),
    discountPercent: num(l.discountPercent),
    taxPercent: num(l.taxPercent),
  }));
export const draftTotal = (lines: DraftLine[]) => invoiceTotals(toLines(lines)).grandTotal;

const CELL = "h-8 w-full rounded border border-slate-200 bg-white px-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-[#007aff]";
const COLUMNS: [keyof DraftLine, string, string][] = [
  ["quantity", "Qty", "w-20"], ["unitPrice", "Unit Price", "w-28"], ["discountPercent", "Disc %", "w-20"], ["taxPercent", "GST %", "w-20"],
];

/** Editable invoice line items with HSN/SAC and CGST+SGST / IGST live breakdown. */
export function LineItemsEditor({ lines, taxMode = "cgst_sgst", onChange }: { lines: DraftLine[]; taxMode?: TaxMode; onChange: (lines: DraftLine[]) => void }) {
  const set = (i: number, key: keyof DraftLine, value: string) => onChange(lines.map((l, n) => (n === i ? { ...l, [key]: value } : l)));
  const totals = invoiceTotals(toLines(lines));
  const split = gstSplit(totals.taxTotal, taxMode);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-[680px] w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2.5">Description</th>
              <th className="w-24 px-3 py-2.5">HSN / SAC</th>
              {COLUMNS.map(([key, label, width]) => <th key={key} className={`px-3 py-2.5 ${width}`}>{label}</th>)}
              <th className="w-14 px-3 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12px]">
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-slate-50/50">
                <td className="px-3 py-2">
                  <input value={line.description} onChange={(e) => set(i, "description", e.target.value)} placeholder="Item or service description" className={CELL} />
                </td>
                <td className="px-3 py-2">
                  <input value={line.hsn} onChange={(e) => set(i, "hsn", e.target.value)} placeholder="8541" className={CELL} />
                </td>
                {COLUMNS.map(([key]) => (
                  <td key={key} className="px-3 py-2">
                    <input type="number" min="0" step="any" value={line[key]} onChange={(e) => set(i, key, e.target.value)} className={CELL} />
                  </td>
                ))}
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onChange(lines.filter((_, n) => n !== i))}
                    disabled={lines.length <= 1}
                    title="Remove item"
                    className="p-1.5 text-slate-400 transition-colors hover:text-rose-500 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ERPButton variant="secondary" icon={Plus} onClick={() => onChange([...lines, blankLine()])}>
          Add Line Item
        </ERPButton>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
          <span>Sub {formatCurrency(totals.subTotal)}</span>
          {totals.discountTotal > 0 && <span>Disc -{formatCurrency(totals.discountTotal)}</span>}
          {taxMode === "igst" ? (
            <span>IGST {formatCurrency(split.igst)}</span>
          ) : (
            <span>CGST {formatCurrency(split.cgst)} + SGST {formatCurrency(split.sgst)}</span>
          )}
          <span className="text-[13px] font-bold text-slate-900">Total {formatCurrency(totals.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
