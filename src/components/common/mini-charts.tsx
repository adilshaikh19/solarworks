import { cn } from "@/lib/utils";

type Point = { label: string; value: number };

/** Vertical bars with a label under each; the tallest bar fills the height. */
export function BarChart({ data, format = String, tone = "bg-[#007aff]" }: { data: Point[]; format?: (n: number) => string; tone?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col justify-end gap-1.5" title={`${d.label}: ${format(d.value)}`}>
          <span className="truncate text-center text-[10px] font-semibold text-slate-500">{d.value ? format(d.value) : ""}</span>
          <div className={cn("w-full rounded-t-md", tone)} style={{ height: `${Math.max(d.value ? 4 : 1, (d.value / max) * 100)}%`, opacity: d.value ? 1 : 0.2 }} />
          <span className="text-center text-[10px] text-slate-400">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Horizontal bars, one row per item: label, bar, value. */
export function HBars({ data, tone = "bg-[#007aff]" }: { data: (Point & { hint?: string })[]; tone?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3 text-[12px]">
          <span className="w-24 shrink-0 capitalize text-slate-600">{d.label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={cn("h-full rounded-full", tone)} style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="w-16 shrink-0 text-right font-semibold text-slate-800">{d.value}{d.hint && <span className="ml-1 font-normal text-slate-400">{d.hint}</span>}</span>
        </div>
      ))}
    </div>
  );
}
