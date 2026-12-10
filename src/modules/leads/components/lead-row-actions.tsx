"use client";

import { MessageCircle, Phone } from "lucide-react";
import type { LeadRow } from "./lead-config";
import { LeadStageMenu } from "./lead-stage-menu";
import { telHref, whatsappHref } from "./lead-stats";

type Props = {
  lead: LeadRow;
  canMove: boolean;
  onMoveStage: (id: string, status: string) => Promise<void>;
};

/** Subtle hover-revealed quick actions for desktop table rows. */
export function LeadRowActions({ lead, canMove, onMoveStage }: Props) {
  const tel = telHref(lead.phone);
  const wa = whatsappHref(lead.phone);

  return (
    <div
      className="flex items-center justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {tel && (
        <a
          href={tel}
          title={`Call ${lead.phone}`}
          aria-label={`Call ${lead.name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <Phone className="h-3.5 w-3.5" />
        </a>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          title="WhatsApp"
          aria-label={`WhatsApp ${lead.name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
        >
          <MessageCircle className="h-3.5 w-3.5" />
        </a>
      )}
      {canMove && !lead.isConverted && (
        <LeadStageMenu currentStatus={lead.status} compact onSelect={(status) => onMoveStage(lead.id, status)} />
      )}
    </div>
  );
}
