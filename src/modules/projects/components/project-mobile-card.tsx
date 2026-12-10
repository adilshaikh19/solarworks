"use client";

import { CheckSquare, Square, Zap } from "lucide-react";
import type { MobileCardCtx } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { timeAgo } from "@/lib/format";
import { cn, formatCurrency } from "@/lib/utils";
import { Assignee } from "../../contacts/components/contact-columns";
import type { ProjectRow } from "./project-config";

type Props = { project: ProjectRow; ctx: MobileCardCtx };

/** Touch-first mobile card for Projects list. */
export function ProjectMobileCard({ project, ctx }: Props) {
  const CheckIcon = ctx.selected ? CheckSquare : Square;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-3.5 shadow-xs transition-colors active:bg-slate-50",
        ctx.selected ? "border-[#007aff] bg-blue-50/30" : "border-slate-200",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {ctx.selectable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                ctx.onToggleSelect();
              }}
              aria-label={`Select ${project.name}`}
              className="-ml-1 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400"
            >
              <CheckIcon className={cn("h-4 w-4", ctx.selected ? "text-[#007aff]" : "text-slate-300")} />
            </button>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold text-slate-900">{project.name}</h3>
            <p className="mt-0.5 truncate text-[12px] text-slate-500">{project.customerName ?? "Unknown customer"}</p>
          </div>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[12px]">
        <div className="flex items-center gap-2">
          {project.systemSize && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
              <Zap className="h-3 w-3 text-amber-500" />
              {project.systemSize}
            </span>
          )}
          <span className="font-semibold text-slate-900">{formatCurrency(project.contractValue)}</span>
        </div>
        <span className="text-[11px] text-slate-400">{timeAgo(project.updatedAt)}</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
        <Assignee name={project.assigneeName} />
        <span className="font-mono text-[10px] text-slate-400">#{project.id.slice(-6).toUpperCase()}</span>
      </div>
    </div>
  );
}
