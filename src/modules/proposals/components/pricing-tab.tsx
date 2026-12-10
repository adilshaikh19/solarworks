import type { ProposalConfig } from "../validators";
import { PricingBreakdown } from "./pricing-breakdown";
import { rupees, type EditorProps } from "./types";
import { Card, LABEL, NumberInput } from "./ui";

type Pricing = ProposalConfig["pricing"];

export function PricingTab({ draft, totals, setConfig }: EditorProps) {
  const p = draft.config.pricing;
  const set = (patch: Partial<Pricing>) => setConfig({ pricing: { ...p, ...patch } });
  const gross = totals.basePlantCost + totals.gstAmount;
  const factor = 1 + p.gstRate / 100;
  const commercial = draft.config.consumerType !== "LT_DS";

  const boxes = [
    { label: "System Capacity (kW)", value: p.capacityKW, onChange: (v: number) => set({ capacityKW: v }), hint: `${totals.watts.toLocaleString("en-IN")} Watts` },
    { label: "Rate / Watt (Excl. GST)", value: p.ratePerWatt, onChange: (v: number) => set({ ratePerWatt: v }), hint: `Base: ${rupees(totals.basePlantCost)}` },
    { label: "GST Rate (%)", value: p.gstRate, onChange: (v: number) => set({ gstRate: v }), hint: `Tax: + ${rupees(totals.gstAmount)}` },
    {
      label: "Rate / Watt (Incl. GST)",
      value: Number((p.ratePerWatt * factor).toFixed(2)),
      onChange: (v: number) => set({ ratePerWatt: Number((v / factor).toFixed(4)) }),
      hint: `Gross: ${rupees(gross)}`,
    },
  ];
  const extras: [keyof Pricing, string, string][] = [
    ["discount", "Special Discount (₹)", "Deducted directly from company invoice"],
    ["rooftopAreaSqFt", "Rooftop Area (Sq. Ft.)", "Printed on quotation & customer declaration"],
    ["centralSubsidy", "Central PM Surya Ghar CFA (₹)", "Direct DBT to customer's bank account"],
    ["stateSubsidy", "State Govt. Subsidy (₹)", "Direct State incentive to customer's bank account"],
  ];

  return (
    <Card title="Plant Pricing & Cost Estimate" className="gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {boxes.map((box) => (
          <label key={box.label} className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <span className={`${LABEL} mb-1`}>{box.label}</span>
            <NumberInput value={box.value} onChange={box.onChange} className="p-1.5 text-[13px] font-bold" />
            <span className="mt-1 block text-[10px] text-slate-400">{box.hint}</span>
          </label>
        ))}
        {extras.map(([key, label, hint]) => (
          <label key={key} className="flex flex-col gap-1.5">
            <span className={LABEL}>{label}</span>
            <NumberInput value={Number(p[key])} onChange={(v) => set({ [key]: v })} className="p-2.5" />
            <span className="text-[9.5px] text-slate-400">{hint}</span>
          </label>
        ))}
        {commercial && (
          <label className="flex flex-col gap-1.5 rounded-md border border-emerald-200 bg-emerald-50/40 p-2.5 sm:col-span-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800">MSME Subsidy Scheme (%)</span>
            <NumberInput value={p.msmeSubsidyPercent} onChange={(v) => set({ msmeSubsidyPercent: v, msmeSubsidyAmount: 0 })} />
            <span className="text-[9.5px] font-medium text-emerald-700">
              Subsidy Value: <b>{rupees(totals.msmeSubsidy)}</b> ({p.msmeSubsidyPercent}% of Base)
            </span>
          </label>
        )}
      </div>
      <PricingBreakdown pricing={p} totals={totals} set={set} />
    </Card>
  );
}
