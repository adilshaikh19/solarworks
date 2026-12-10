import { StatusBadge } from "@/components/common/status-badge";
import { humanize } from "@/lib/format";

const PRIORITY_STYLE: Record<string, string> = {
  low: "text-slate-500", medium: "text-[#007aff]", high: "text-amber-600", urgent: "font-bold text-rose-600",
};

export const priorityCell = (priority: string) => <span className={`text-[12px] font-medium ${PRIORITY_STYLE[priority] ?? ""}`}>{humanize(priority)}</span>;
export const statusCell = (status: string) => <StatusBadge status={status} />;

/** Two-line cell: bold title over a muted second line. */
export const titleCell = (title: string, sub?: string | null) => (
  <div className="flex max-w-[280px] flex-col">
    <span className="truncate font-semibold text-slate-900">{title}</span>
    {sub && <span className="truncate font-mono text-[11px] text-slate-500">{sub}</span>}
  </div>
);
