import { PrintButton } from "@/modules/proposals/print/print-button";
import type { Company } from "@/modules/tenants/company";
import { formatCurrency } from "@/lib/utils";
import type { InvoiceRow } from "../components/types";

const CELL = "border border-slate-300 px-2 py-2";
const HEAD = `${CELL} font-bold uppercase tracking-wide`;
const date = (d: string) => new Date(d).toLocaleDateString("en-IN");
const SUMMARY = (i: InvoiceRow): [string, string, string?][] => [
  ["Sub Total", formatCurrency(i.subTotal)],
  ["Discount", `- ${formatCurrency(i.discountTotal)}`],
  ["Tax", `+ ${formatCurrency(i.taxTotal)}`],
];

type Branding = { logo: boolean; stamp: boolean; signature: boolean };

export function InvoiceDocument({ invoice: i, company: c, branding }: { invoice: InvoiceRow; company: Company; branding: Branding }) {
  const terms = c.invoiceTerms.split("\n").filter(Boolean);
  const meta: [string, string][] = [
    ["Invoice No.", i.number], ["Invoice Date", date(i.issueDate)], ["Due Date", date(i.dueDate)],
    ["Project", i.projectName ?? "--"], ["Type / Status", `${i.type} / ${i.status}`.toUpperCase()],
  ];
  const b = i.billing;
  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans">
      <div className="sticky top-0 z-50 flex items-center justify-between bg-[#1e293b] p-4 text-white print:hidden">
        <div className="flex flex-col">
          <span className="text-[14px] font-bold">Invoice Print Preview: {i.number}</span>
          <span className="text-[11px] text-slate-300">Use A4 portrait and margins set to default or none.</span>
        </div>
        <PrintButton label="Print / Save PDF" />
      </div>
      <div id="invoice-print-root" className="mx-auto my-8 min-h-[297mm] w-[210mm] overflow-hidden bg-white text-slate-800 shadow-xl print:m-0 print:w-full print:shadow-none">
        <div className="flex items-start justify-between gap-6 border-b border-slate-300 px-8 py-6">
          <div>
            <h1 className="text-[24px] font-black tracking-tight text-[#1e293b]">TAX INVOICE</h1>
            <p className="mt-1 text-[11px] text-slate-600">Original for Recipient</p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            {branding.logo && <img src="/api/branding/logo" alt="" className="mb-2 ml-auto h-12 w-auto object-contain" />}
            <p className="text-[18px] font-black text-[#1e293b]">{c.name}</p>
            <p className="mt-1">{c.address}</p>
            <p>{[c.gstin && `GSTIN: ${c.gstin}`, c.phone].filter(Boolean).join(" • ")}</p>
            <p>{c.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-b border-slate-300 px-8 py-5">
          <div className="border border-slate-300 p-3 text-[11px] text-slate-700">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Bill To</p>
            <p className="text-[13px] font-bold text-slate-800">{b.name || "--"}</p>
            <p className="mt-1">{[b.address, b.city, b.state].filter(Boolean).join(", ") || "--"}</p>
            <p className="mt-1">{b.phone || "--"} • {b.email || "--"}</p>
          </div>
          <div className="border border-slate-300 p-3">
            <table className="w-full text-[11px]">
              <tbody>
                {meta.map(([k, v]) => (
                  <tr key={k}><td className="py-1 font-semibold text-slate-500">{k}</td><td className="py-1 text-right font-bold text-slate-800">{v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-8 py-5">
          <table className="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr className="bg-slate-100">
                <th className={`${HEAD} text-left`}>#</th>
                <th className={`${HEAD} text-left`}>Description</th>
                {["Qty", "Unit Price", "Disc %", "Tax %", "Amount"].map((h) => <th key={h} className={`${HEAD} text-right`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {i.items.map((l, n) => (
                <tr key={n}>
                  <td className={CELL}>{n + 1}</td>
                  <td className={CELL}>{l.description}</td>
                  <td className={`${CELL} text-right`}>{l.quantity}</td>
                  <td className={`${CELL} text-right`}>{formatCurrency(l.unitPrice)}</td>
                  <td className={`${CELL} text-right`}>{l.discountPercent}%</td>
                  <td className={`${CELL} text-right`}>{l.taxPercent}%</td>
                  <td className={`${CELL} text-right font-semibold`}>{formatCurrency(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-4 px-8 pb-6">
          <div className="border border-slate-300 p-3 text-[11px]">
            {terms.length > 0 && (
              <>
                <p className="mb-1 font-bold uppercase tracking-wide text-slate-700">Terms &amp; Conditions</p>
                <ol className="list-decimal space-y-1 pl-4 text-slate-600">{terms.map((t, n) => <li key={n}>{t}</li>)}</ol>
              </>
            )}
            {i.notes && <p className="mt-2 text-slate-700"><span className="font-semibold">Notes:</span> {i.notes}</p>}
            {c.accountNumber && (
              <p className="mt-3 text-slate-600">
                <span className="font-semibold">Bank:</span> {c.bankName} • A/c {c.accountNumber} • IFSC {c.ifsc}
              </p>
            )}
          </div>
          <div className="border border-slate-300 p-3">
            <table className="w-full text-[11px]">
              <tbody>
                {SUMMARY(i).map(([k, v]) => (
                  <tr key={k}><td className="py-1 font-semibold text-slate-600">{k}</td><td className="py-1 text-right font-semibold">{v}</td></tr>
                ))}
                <tr className="border-t border-slate-300">
                  <td className="py-2 font-black uppercase text-slate-800">Grand Total</td>
                  <td className="py-2 text-right text-[14px] font-black text-slate-800">{formatCurrency(i.grandTotal)}</td>
                </tr>
                <tr><td className="py-1 font-semibold text-slate-600">Amount Paid</td><td className="py-1 text-right font-semibold">{formatCurrency(i.amountPaid)}</td></tr>
                <tr><td className="py-1 font-semibold text-slate-600">Balance Due</td><td className="py-1 text-right font-bold text-red-700">{formatCurrency(i.balanceDue)}</td></tr>
              </tbody>
            </table>
            <div className="mt-6 text-right">
              <p className="text-[10px] text-slate-500">For {c.name}</p>
              <div className="mt-2 flex h-16 items-end justify-end gap-2">
                {branding.stamp && <img src="/api/branding/stamp" alt="" className="max-h-16 w-auto object-contain opacity-90" />}
                {branding.signature && <img src="/api/branding/signature" alt="" className="max-h-12 w-auto object-contain" />}
              </div>
              <div className="inline-block min-w-[170px] border-t border-slate-400">
                <p className="pt-1 text-[10px] text-slate-600">Authorized Signatory</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-between border-t border-slate-300 px-8 py-2 text-[10px] text-slate-500">
          <span>This is a system-generated invoice.</span>
          <span>Page 1 / 1</span>
        </div>
      </div>
    </div>
  );
}
