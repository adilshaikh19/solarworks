"use client";

import { CheckSquare, MapPin, MessageCircle, Phone, Square, Zap } from "lucide-react";
import type { MobileCardCtx } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize, timeAgo } from "@/lib/format";
import { cn, formatCurrency } from "@/lib/utils";
import { Assignee, location } from "../../contacts/components/contact-columns";
import type { LeadRow } from "./lead-config";
import { LeadStageMenu } from "./lead-stage-menu";
import { telHref, whatsappHref } from "./lead-stats";
import { PriorityBadge } from "./priority-badge";

type Props = {
  lead: LeadRow;
  ctx: MobileCardCtx;
  canMove: boolean;
  onMoveStage: (id: string, status: string) => Promise<void>;
};

/** Touch-first mobile card for Leads with 1-tap Call, WhatsApp, and Stage switching. */
export function LeadMobileCard({ lead, ctx, canMove, onMoveStage }: Props) {
  const tel = telHref(lead.phone);
  const wa = whatsappHref(lead.phone);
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
              aria-label={`Select ${lead.name}`}
              className="-ml-1 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400"
            >
              <CheckIcon className={cn("h-4 w-4", ctx.selected ? "text-[#007aff]" : "text-slate-300")} />
            </button>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold text-slate-900">{lead.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-slate-500">
              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{location(lead)}</span>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusBadge status={lead.status} />
          <PriorityBadge priority={lead.priority} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[12px]">
        <div className="flex items-center gap-2">
          {lead.systemSize && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
              <Zap className="h-3 w-3 text-orange-500" />
              {lead.systemSize}
            </span>
          )}
          {lead.estimatedValue > 0 && (
            <span className="font-semibold text-slate-900">{formatCurrency(lead.estimatedValue)}</span>
          )}
          <span className="text-[11px] text-slate-400">{humanize(lead.source)}</span>
        </div>
        <span className="text-[11px] text-slate-400">{timeAgo(lead.updatedAt)}</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5" onClick={(e) => e.stopPropagation()}>
        <Assignee name={lead.assigneeName} />
        <div className="flex items-center gap-1.5">
          {tel && (
            <a
              href={tel}
              aria-label={`Call ${lead.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${lead.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          )}
          {canMove && !lead.isConverted && (
            <LeadStageMenu currentStatus={lead.status} compact onSelect={(status) => onMoveStage(lead.id, status)} />
          )}
        </div>
      </div>
    </div>
  );
}
