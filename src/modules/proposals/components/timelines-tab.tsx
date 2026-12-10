import type { EditorProps } from "./types";
import { Card, LABEL, NumberInput } from "./ui";

const STAGES = [
  ["feasibility", "1. Feasibility & Design"],
  ["materialDispatch", "2. Material Dispatch"],
  ["installation", "3. Installation"],
  ["commissioning", "4. Commissioning"],
] as const;

export function TimelinesTab({ draft, setConfig }: EditorProps) {
  const { schedule } = draft.config;
  return (
    <Card title="Execution Schedule Timelines (Days)">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAGES.map(([key, label]) => (
          <label key={key} className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <span className={`${LABEL} mb-1`}>{label}</span>
            <NumberInput value={schedule[key]} onChange={(v) => setConfig({ schedule: { ...schedule, [key]: v } })} className="p-1.5 text-center font-bold" />
            <span className="mt-1 block text-center text-[10px] text-slate-400">Days</span>
          </label>
        ))}
      </div>
    </Card>
  );
}
