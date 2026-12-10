import { cn } from "@/lib/utils";

type BarPoint = { label: string; value: number };

/** Clean vertical column chart with subtle Y-axis ticks and highlighted peak bar. */
export function RevenueChart({ data, format }: { data: BarPoint[]; format: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const peak = Math.max(...data.map((d) => d.value), 0);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((r) => format(Math.round(max * r)));

  return (
    <div className="flex gap-3 pt-2">
      <div className="flex h-44 flex-col justify-between pb-6 text-right text-[10.5px] font-medium tabular-nums text-slate-400">
        {ticks.map((t, i) => <span key={i}>{t}</span>)}
      </div>
      <div className="relative flex flex-1 flex-col">
        <div className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="border-b border-dashed border-slate-100" />)}
        </div>
        <div className="relative z-10 flex h-44 items-end justify-around gap-2 pb-6 pt-1">
          {data.map((d) => {
            const pct = Math.max(d.value > 0 ? 8 : 3, Math.round((d.value / max) * 100));
            const isPeak = d.value > 0 && d.value === peak;
            return (
              <div key={d.label} className="group flex h-full flex-1 flex-col items-center justify-end">
                <span className="mb-1 text-[10px] font-semibold tabular-nums text-slate-500 opacity-0 transition-opacity group-hover:opacity-100">
                  {format(d.value)}
                </span>
                <div
                  title={`${d.label}: ${format(d.value)}`}
                  style={{ height: `${pct}%` }}
                  className={cn(
                    "w-full max-w-[26px] rounded-t-md transition-all",
                    isPeak ? "bg-teal-600 shadow-xs" : "bg-teal-600/15 group-hover:bg-teal-600/35",
                  )}
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-around text-[11px] font-medium text-slate-500">
          {data.map((d) => <span key={d.label}>{d.label}</span>)}
        </div>
      </div>
    </div>
  );
}

const RING_COLORS = ["#0d9488", "#16a34a", "#f59e0b", "#64748b", "#007aff", "#8b5cf6"];

type Slice = { label: string; value: number };

function buildSegments(slices: Slice[], total: number, circ: number, gap: number) {
  let offset = 0;
  return slices.map((s, idx) => {
    const share = total > 0 ? s.value / total : 0;
    const len = Math.max(0, share * circ - gap);
    const seg = { ...s, pct: total > 0 ? Math.round(share * 100) : 0, color: RING_COLORS[idx % RING_COLORS.length]!, len, offset };
    offset += share * circ;
    return seg;
  });
}

/** Segmented SVG donut ring with center metric & 2-column legend. */
export function DonutRing({ slices, centerLabel, centerValue }: { slices: Slice[]; centerLabel: string; centerValue: string | number }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const radius = 50;
  const circ = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? 4 : 0;
  const segments = buildSegments(slices, total, circ, gap);

  return (
    <div className="flex flex-col items-center gap-4 pt-1">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="10" />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${seg.len} ${circ}`}
              strokeDashoffset={-seg.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[20px] font-bold tabular-nums leading-none text-slate-900">{centerValue}</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{centerLabel}</span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px]">
        {segments.slice(0, 6).map((seg) => (
          <div key={seg.label} className="flex items-center gap-1.5 truncate">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="truncate capitalize text-slate-600">{seg.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-slate-800">{seg.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
