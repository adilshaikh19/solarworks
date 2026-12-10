"use client";

import { Calendar, CheckSquare, Square, User } from "lucide-react";
import type { MobileCardCtx } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize } from "@/lib/format";
import { cn, formatDate } from "@/lib/utils";

export type ServiceTicket = {
  id: string;
  number: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  scheduledAt: string | null;
  projectName: string | null;
  assigneeName: string | null;
};

/** Touch-friendly mobile card for Service Requests. */
export function ServiceMobileCard({
  ticket, ctx, onClick,
}: {
  ticket: ServiceTicket;
  ctx: MobileCardCtx;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-xl border bg-white p-3.5 shadow-2xs transition-colors active:bg-slate-50",
        ctx.selected ? "border-[#007aff] bg-blue-50/30" : "border-slate-200",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {ctx.selectable && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); ctx.onToggleSelect(); }}
              className="mt-0.5 shrink-0 text-slate-400"
              aria-label="Select ticket"
            >
              {ctx.selected ? <CheckSquare className="h-4 w-4 text-[#007aff]" /> : <Square className="h-4 w-4" />}
            </button>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] font-semibold text-slate-500">{ticket.number}</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">{humanize(ticket.category)}</span>
              <StatusBadge status={ticket.priority} />
            </div>
            <p className="mt-0.5 truncate text-[13.5px] font-semibold text-slate-900">{ticket.title}</p>
            {ticket.projectName && <p className="truncate text-[11.5px] text-slate-500">{ticket.projectName}</p>}
          </div>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11.5px] text-slate-500">
        <span className="flex items-center gap-1 truncate">
          <User className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{ticket.assigneeName || "Unassigned"}</span>
        </span>
        {ticket.scheduledAt && (
          <span className="flex shrink-0 items-center gap-1">
            <Calendar className="h-3 w-3 text-slate-400" />
            {formatDate(ticket.scheduledAt)}
          </span>
        )}
      </div>
    </div>
  );
}
