import { rupees, type EditorProps } from "./types";
import { Card, NumberInput } from "./ui";

const INPUTS = [
  ["dailyUnitsPerKW", "Daily Yield (per kW):", "Unit/kW"],
  ["sunnyDaysPerYear", "Sunny Days / Year:", "Days"],
  ["electricityRate", "Grid Tariff Rate (₹):", "/ Unit"],
] as const;

export function EnergyCard({ draft, totals, setConfig }: EditorProps) {
  const p = draft.config.pricing;
  const daily = Number((p.capacityKW * p.dailyUnitsPerKW).toFixed(1));
  return (
    <Card title="Energy Generation & ROI">
      <div className="flex flex-col gap-2.5 text-[11px] text-slate-600">
        {INPUTS.map(([key, label, unit]) => (
          <label key={key} className="flex items-center justify-between gap-2">
            <span className="font-medium">{label}</span>
            <span className="flex items-center gap-1">
              <NumberInput value={p[key]} onChange={(v) => setConfig({ pricing: { ...p, [key]: v } })} className="h-7 w-16 px-1 py-0 text-center text-[11px] font-bold" />
              {unit}
            </span>
          </label>
        ))}
        <p className="flex justify-between">Daily Generation: <b className="text-slate-800">{daily} Units / Day</b></p>
        <p className="flex justify-between">Annual Generation: <b className="text-slate-800">{totals.annualUnits.toLocaleString("en-IN")} kWh</b></p>
        <p className="flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-700">
          Annual Power Savings: <span className="text-[13px]">{rupees(totals.annualSavings)} / Yr</span>
        </p>
        <p className="flex justify-between text-[10px] text-slate-400">Estimated Payback: <b className="text-slate-700">{totals.paybackYears} Years</b></p>
      </div>
    </Card>
  );
}
