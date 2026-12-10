import { formatCurrency } from "@/lib/utils";
import { PrintButton } from "@/modules/proposals/print/print-button";
import type { Company } from "@/modules/tenants/company";
import type { PoRow } from "../components/types";

const CELL = "border border-slate-300 px-2 py-2";
const date = (d: string) => new Date(d).toLocaleDateString("en-IN");

export function PoDocument({ po, company: c, logo }: { po: PoRow; company: Company; logo: boolean }) {
  const totals: [string, number][] = [["Sub Total", po.subTotal], ["Tax", po.taxTotal], ["Shipping", po.shipping]];
  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans">
      <div className="sticky top-0 z-50 flex items-center justify-between bg-[#1e293b] p-4 text-white print:hidden">
        <span className="text-[14px] font-bold">Purchase Order Preview: {po.number}</span>
        <PrintButton label="Print / Save PDF" />
      </div>
      <div className="mx-auto my-8 min-h-[297mm] w-[210mm] bg-white text-slate-800 shadow-xl print:m-0 print:w-full print:shadow-none">
        <div className="flex items-start justify-between gap-6 border-b border-slate-300 px-8 py-6">
          <div>
            <h1 className="text-[24px] font-black tracking-tight text-[#1e293b]">PURCHASE ORDER</h1>
            <p className="mt-1 text-[12px] font-bold">{po.number}</p>
            <p className="text-[11px] text-slate-600">Date: {date(po.createdAt)}{po.expectedDate && ` • Expected: ${date(po.expectedDate)}`}</p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            {logo && <img src="/api/branding/logo" alt="" className="mb-2 ml-auto h-12 w-auto object-contain" />}
            <p className="text-[18px] font-black text-[#1e293b]">{c.name}</p>
            <p>{c.address}</p>
            <p>{[c.gstin && `GSTIN: ${c.gstin}`, c.phone].filter(Boolean).join(" • ")}</p>
          </div>
        </div>
        <div className="border-b border-slate-300 px-8 py-4 text-[12px]">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Vendor</p>
          <p className="text-[14px] font-bold">{po.vendorName}</p>
        </div>
        <div className="px-8 py-5">
          <table className="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr className="bg-slate-100">
                {["#", "Description", "Qty", "Unit Price", "Tax %", "Amount"].map((h, n) => <th key={h} className={`${CELL} font-bold uppercase ${n > 1 ? "text-right" : "text-left"}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {po.items.map((l, n) => (
                <tr key={n}>
                  <td className={CELL}>{n + 1}</td><td className={CELL}>{l.description}</td>
                  <td className={`${CELL} text-right`}>{l.quantity} {l.unit}</td><td className={`${CELL} text-right`}>{formatCurrency(l.unitPrice)}</td>
                  <td className={`${CELL} text-right`}>{l.taxPercent}%</td><td className={`${CELL} text-right font-semibold`}>{formatCurrency(l.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between gap-6 px-8 pb-8">
          <p className="max-w-[50%] text-[11px] text-slate-600">{po.notes && <><span className="font-semibold">Notes:</span> {po.notes}</>}</p>
          <table className="w-[45%] text-[11px]">
            <tbody>
              {totals.map(([k, v]) => <tr key={k}><td className="py-1 font-semibold text-slate-600">{k}</td><td className="py-1 text-right">{formatCurrency(v)}</td></tr>)}
              <tr className="border-t border-slate-300"><td className="py-2 font-black uppercase">Grand Total</td><td className="py-2 text-right text-[14px] font-black">{formatCurrency(po.grandTotal)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="px-8 pb-10 text-right text-[10px] text-slate-500">
          <div className="ml-auto mt-10 inline-block min-w-[170px] border-t border-slate-400 pt-1">Authorized Signatory, {c.name}</div>
        </div>
      </div>
    </div>
  );
}
