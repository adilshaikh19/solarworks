import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HT_MILESTONES, LT_MILESTONES } from "../defaults";
import { rupees, type EditorProps } from "./types";
import { Card, FIELD, NumberInput, SMALL_BUTTON } from "./ui";

const PRESETS = {
  LT: LT_MILESTONES,
  HT: HT_MILESTONES,
  "3-Stage": [
    { label: "Advance with Booking / Order", percentage: 20 },
    { label: "Material Delivery on Site", percentage: 60 },
    { label: "Testing & Handover / Net Metering", percentage: 20 },
  ],
  "50/50": [
    { label: "Advance with Booking", percentage: 50 },
    { label: "Material Dispatch & Installation", percentage: 50 },
  ],
};

export function MilestonesCard({ draft, totals, setConfig }: EditorProps) {
  const { milestones } = draft.config;
  const total = milestones.reduce((sum, m) => sum + m.percentage, 0);
  const change = (index: number, patch: Partial<(typeof milestones)[number]>) =>
    setConfig({ milestones: milestones.map((m, i) => (i === index ? { ...m, ...patch } : m)) });
  const addStage = () =>
    setConfig({ milestones: [...milestones, { label: `Stage ${milestones.length + 1}`, percentage: Math.max(0, 100 - total) }] });
  const tone = total === 100 ? "border-emerald-300 bg-emerald-100 text-emerald-700" : "border-amber-300 bg-amber-100 text-amber-800";

  return (
    <Card
      title="Payment Schedule"
      action={<span className={cn("rounded border px-2 py-0.5 text-[10px] font-bold", tone)}>{total === 100 ? "100% Total ✓" : `${total}% (Target 100%)`}</span>}
    >
      <div className="flex flex-col gap-2.5 text-[11px]">
        {milestones.map((m, index) => (
          <div key={index} className="flex flex-col gap-2 rounded border border-slate-200 bg-slate-50 p-2.5">
            <div className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold">{index + 1}</span>
              <input aria-label="Stage" value={m.label} onChange={(e) => change(index, { label: e.target.value })} className={`${FIELD} h-7 w-full px-2 font-semibold`} />
              {milestones.length > 1 && (
                <button type="button" aria-label="Delete milestone" onClick={() => setConfig({ milestones: milestones.filter((_, i) => i !== index) })}>
                  <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 pl-6">
              <span className="flex items-center gap-1">
                Share:
                <NumberInput value={m.percentage} onChange={(v) => change(index, { percentage: v })} className="h-6 w-14 px-1 py-0 text-center text-[11px] font-bold" />%
              </span>
              <b className="text-slate-800">{rupees(totals.milestones[index]?.amount ?? 0)}</b>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-200 pt-2">
          <button type="button" className={SMALL_BUTTON} onClick={addStage}>
            <Plus className="h-3 w-3 text-[#ff7a59]" /> Add Stage
          </button>
          <div className="flex items-center gap-1">
            {Object.entries(PRESETS).map(([name, stages]) => (
              <button key={name} type="button" onClick={() => setConfig({ milestones: stages })} className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-700 hover:bg-slate-200">
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
