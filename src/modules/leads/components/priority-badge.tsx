import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  low: "bg-slate-100 text-slate-700 border-slate-200",
};

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", STYLES[priority])}>
      {priority}
    </span>
  );
}
