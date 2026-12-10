import { Pencil } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ProposalConfig } from "../validators";
import { rupees, type Totals } from "./types";

type Pricing = ProposalConfig["pricing"];
type Props = { pricing: Pricing; totals: Totals; set: (patch: Partial<Pricing>) => void };
type Row = { label: string; hint?: string; value: number; sign?: string; tone?: string; edit?: (amount: number) => void };

/** Amount with a pencil: typing a total writes back to the rate that produces it. */
function Amount({ row }: { row: Row }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null) row.edit?.(Number(draft) || 0);
    setDraft(null);
  };
  if (draft !== null) {
    return (
      <input
        autoFocus
        type="number"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => (e.key === "Enter" ? commit() : e.key === "Escape" && setDraft(null))}
        className="w-28 rounded border border-[#ff7a59] px-1.5 py-0.5 text-right font-bold"
      />
    );
  }
  return (
    <span className="font-bold">
      {row.sign}
      {rupees(row.value)}
      {row.edit && (
        <button type="button" title="Edit amount" onClick={() => setDraft(String(Math.round(row.value)))} className="ml-1.5 align-middle text-slate-500 hover:text-[#ff7a59]">
          <Pencil className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

export function PricingBreakdown({ pricing: p, totals: t, set }: Props) {
  const rate = (base: number) => t.watts > 0 && set({ ratePerWatt: Number((base / t.watts).toFixed(4)) });
  const rows: (Row | false)[] = [
    { label: "1. Base Plant Value", hint: `${t.watts.toLocaleString("en-IN")} Watts × ₹${p.ratePerWatt} / Watt (Excl. GST)`, value: t.basePlantCost, edit: rate },
    {
      label: "2. Goods & Services Tax (GST)", hint: `Unified GST Rate: ${p.gstRate}%`, value: t.gstAmount, sign: "+ ",
      edit: (v) => t.basePlantCost > 0 && set({ gstRate: Number(((v / t.basePlantCost) * 100).toFixed(2)) }),
    },
    { label: "3. Total Plant Value (Gross Incl. GST)", value: t.basePlantCost + t.gstAmount },
    p.discount > 0 && { label: "4. Special Discount / Concession", value: p.discount, sign: "- " },
    {
      label: "Net Payable Amount to Company (Invoice Total)", hint: "Full amount payable by customer to company in milestones",
      value: t.grandTotal, tone: "bg-slate-100/70 text-[14px] text-slate-900", edit: (v) => rate((v + p.discount) / (1 + p.gstRate / 100)),
    },
    t.msmeSubsidy > 0 && { label: `MSME Subsidy Scheme (${p.msmeSubsidyPercent}%)`, value: t.msmeSubsidy, sign: "- ", tone: "text-emerald-700" },
    p.centralSubsidy > 0 && { label: "Central PM Surya Ghar CFA Subsidy (DBT)", value: p.centralSubsidy, sign: "- " },
    p.stateSubsidy > 0 && { label: "State Govt. Subsidy (DBT)", value: p.stateSubsidy, sign: "- " },
    {
      label: "Net Effective Cost to Customer (After Incentives)", hint: "Out-of-pocket expenditure after government DBT / MSME subsidies",
      value: t.effectiveCost, tone: "bg-emerald-50/50 text-[14px] text-emerald-800",
    },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <h3 className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-700">
        Financial Estimate & Payment Breakdown
      </h3>
      <div className="divide-y divide-slate-100 text-[12px] text-slate-800">
        {rows.filter((r): r is Row => r !== false).map((row) => (
          <div key={row.label} className={cn("flex items-center justify-between gap-3 px-4 py-2.5", row.tone)}>
            <div>
              <span className="block font-semibold">{row.label}</span>
              {row.hint && <span className="block text-[10px] font-normal text-slate-400">{row.hint}</span>}
            </div>
            <Amount row={row} />
          </div>
        ))}
      </div>
    </div>
  );
}
