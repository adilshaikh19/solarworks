"use client";

import { Calendar, FileText, Save } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { gstSplit, type TaxMode } from "../calc";
import { LineItemsEditor, toLines, type DraftLine } from "./line-items-editor";
import type { InvoiceRow } from "./types";
import { FIELD, LABEL, Panel } from "./ui";

const TAX_OPTIONS = [
  { value: "cgst_sgst", label: "CGST + SGST (Intra-State)" },
  { value: "igst", label: "IGST (Inter-State)" },
];
const toDraft = (i: InvoiceRow): DraftLine[] =>
  i.items.map((l) => ({ description: l.description, hsn: l.hsn ?? "", quantity: String(l.quantity), unitPrice: String(l.unitPrice), discountPercent: String(l.discountPercent), taxPercent: String(l.taxPercent) }));

function DraftEditor({ invoice, onSaved }: { invoice: InvoiceRow; onSaved: () => void }) {
  const [type, setType] = useState(invoice.type);
  const [taxMode, setTaxMode] = useState<TaxMode>(invoice.billing.taxMode ?? "cgst_sgst");
  const [dueDate, setDueDate] = useState(invoice.dueDate);
  const [notes, setNotes] = useState(invoice.notes ?? "");
  const [lines, setLines] = useState(toDraft(invoice));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await api(`/api/invoices/${invoice.id}`, { method: "PATCH", json: { type, taxMode, dueDate, notes, items: toLines(lines) } });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <FormAlert message={error} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label className={LABEL}>Invoice Milestone Type</label>
          <MasterSelect category="invoice_type" value={type} onChange={setType} className="h-9 border-slate-200 bg-white" />
        </div>
        <div className="space-y-1">
          <label className={LABEL}>GST Tax Mode</label>
          <ERPSelect value={taxMode} onChange={(v) => setTaxMode(v as TaxMode)} options={TAX_OPTIONS} />
        </div>
        <div className="space-y-1">
          <label className={LABEL}>Due Date</label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={FIELD} />
        </div>
        <div className="space-y-1">
          <label className={LABEL}>Draft Notes</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes or terms..." className={FIELD} />
        </div>
      </div>
      <LineItemsEditor lines={lines} taxMode={taxMode} onChange={setLines} />
      <div className="flex justify-end">
        <ERPButton icon={Save} loading={saving} onClick={() => void save()}>Save Draft</ERPButton>
      </div>
    </div>
  );
}

function ReadOnlyTable({ invoice }: { invoice: InvoiceRow }) {
  const mode = invoice.billing.taxMode ?? "cgst_sgst";
  const split = gstSplit(invoice.taxTotal, mode);
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-[560px] w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">Description</th>
            <th className="px-3 py-3">HSN/SAC</th>
            <th className="px-3 py-3 text-center">Qty</th>
            <th className="px-3 py-3 text-right">Unit Price</th>
            <th className="px-3 py-3 text-center">Disc %</th>
            <th className="px-3 py-3 text-center">GST %</th>
            <th className="px-4 py-3 text-right">Line Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-[13px]">
          {invoice.items.map((l, i) => (
            <tr key={i} className="hover:bg-slate-50/50">
              <td className="px-4 py-3 font-medium text-slate-800">{l.description}</td>
              <td className="px-3 py-3 font-mono text-[12px] text-slate-500">{l.hsn || "—"}</td>
              <td className="px-3 py-3 text-center text-slate-600">{l.quantity}</td>
              <td className="px-3 py-3 text-right text-slate-600">{formatCurrency(l.unitPrice)}</td>
              <td className="px-3 py-3 text-center text-slate-600">{l.discountPercent}%</td>
              <td className="px-3 py-3 text-center text-slate-600">{l.taxPercent}%</td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(l.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="divide-y divide-slate-100 border-t border-slate-200 bg-slate-50/40 text-[12.5px]">
          <tr><td colSpan={6} className="px-4 py-2 text-right text-slate-500">Subtotal</td><td className="px-4 py-2 text-right font-medium text-slate-800">{formatCurrency(invoice.subTotal)}</td></tr>
          {invoice.discountTotal > 0 && <tr><td colSpan={6} className="px-4 py-2 text-right text-slate-500">Discount</td><td className="px-4 py-2 text-right font-medium text-rose-600">-{formatCurrency(invoice.discountTotal)}</td></tr>}
          {mode === "igst" ? (
            <tr><td colSpan={6} className="px-4 py-2 text-right text-slate-500">IGST</td><td className="px-4 py-2 text-right font-medium text-slate-800">{formatCurrency(split.igst)}</td></tr>
          ) : (
            <>
              <tr><td colSpan={6} className="px-4 py-2 text-right text-slate-500">CGST</td><td className="px-4 py-2 text-right font-medium text-slate-800">{formatCurrency(split.cgst)}</td></tr>
              <tr><td colSpan={6} className="px-4 py-2 text-right text-slate-500">SGST</td><td className="px-4 py-2 text-right font-medium text-slate-800">{formatCurrency(split.sgst)}</td></tr>
            </>
          )}
          <tr className="bg-slate-50 text-[13px] font-semibold">
            <td colSpan={6} className="px-4 py-3 text-right text-slate-700">Grand Total</td>
            <td className="px-4 py-3 text-right text-[14px] font-bold text-slate-900">{formatCurrency(invoice.grandTotal)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function ItemsCard({ invoice, canEdit, onSaved }: { invoice: InvoiceRow; canEdit: boolean; onSaved: () => void }) {
  return (
    <Panel
      icon={FileText}
      title="Invoice Line Items"
      aside={<div className="flex items-center gap-1.5 text-[12px] text-slate-500"><Calendar className="h-3.5 w-3.5 text-slate-400" />Due: {formatDate(invoice.dueDate)}</div>}
    >
      {invoice.status === "draft" && canEdit ? <DraftEditor invoice={invoice} onSaved={onSaved} /> : <ReadOnlyTable invoice={invoice} />}
    </Panel>
  );
}
