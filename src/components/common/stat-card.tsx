import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  blue: { tile: "bg-[#007aff]/10 text-[#007aff]", value: "text-slate-900" },
  green: { tile: "bg-emerald-50 text-emerald-600", value: "text-emerald-600" },
  amber: { tile: "bg-amber-50 text-amber-600", value: "text-amber-600" },
  slate: { tile: "bg-slate-100 text-slate-600", value: "text-slate-900" },
} as const;

type Props = { label: string; value: React.ReactNode; hint?: string; icon: LucideIcon; tone?: keyof typeof TONES; className?: string };

/** KPI tile used above lists and on detail pages. */
export function StatCard({ label, value, hint, icon: Icon, tone = "blue", className }: Props) {
  return (
    <div className={cn("rounded-lg border border-slate-200 bg-white p-3 shadow-xs sm:p-4", className)}>
      <div className="flex items-center justify-between">
        <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px]">{label}</span>
        <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md sm:h-8 sm:w-8", TONES[tone].tile)}>
          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
      </div>
      <div className={cn("mt-1.5 truncate text-[16px] font-bold sm:mt-2 sm:text-[20px]", TONES[tone].value)}>{value}</div>
      {hint && <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:mt-1 sm:text-[11px]">{hint}</p>}
    </div>
  );
}
