"use client";

import { Calendar, Phone, Zap } from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Assignee } from "../../contacts/components/contact-columns";
import type { LeadRow } from "./lead-config";
import { LeadStageMenu } from "./lead-stage-menu";
import { telHref } from "./lead-stats";
import { PriorityBadge } from "./priority-badge";

type Props = {
  lead: LeadRow;
  draggable: boolean;
  onMoveStage?: (status: string) => Promise<void>;
};

export function KanbanCard({ lead, draggable, onMoveStage }: Props) {
  const tel = telHref(lead.phone);

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => e.dataTransfer.setData("leadId", lead.id)}
      className="group flex shrink-0 flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-xs transition-all hover:border-[#007aff] hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <Link href={`/dashboard/leads/${lead.id}`} className="min-w-0 flex-1">
          <h4 className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-[#007aff]">{lead.name}</h4>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Phone className="h-3 w-3 text-slate-400" />
            <span>{lead.phone}</span>
          </div>
        </Link>
        <PriorityBadge priority={lead.priority} />
      </div>

      {(lead.systemSize || lead.estimatedValue > 0) && (
        <div className="flex items-center gap-2">
          {lead.systemSize && (
            <span className="flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
              <Zap className="h-3 w-3 text-orange-500" />
              {lead.systemSize}
            </span>
          )}
          {lead.estimatedValue > 0 && <span className="text-[11px] font-semibold text-slate-700">{formatCurrency(lead.estimatedValue)}</span>}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px]">
        <Assignee name={lead.assigneeName} />
        <div className="flex items-center gap-1.5">
          {tel && (
            <a
              href={tel}
              aria-label={`Call ${lead.name}`}
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Phone className="h-3 w-3" />
            </a>
          )}
          {onMoveStage && draggable && !lead.isConverted ? (
            <LeadStageMenu currentStatus={lead.status} compact label="Move" onSelect={onMoveStage} />
          ) : (
            <span className="flex items-center gap-1 font-medium text-slate-400">
              <Calendar className="h-3 w-3" />
              {formatDate(lead.createdAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
