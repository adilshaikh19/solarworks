"use client";

import { CheckCircle, MessageCircle, Phone } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import type { LeadRow } from "./lead-config";
import { LeadStageMenu } from "./lead-stage-menu";
import { telHref, whatsappHref } from "./lead-stats";

type Props = {
  lead: LeadRow;
  canUpdate: boolean;
  canConvert: boolean;
  onMoveStage: (status: string) => Promise<void>;
  onConvert: () => void;
};

/** Sticky thumb-reachable action bar at the bottom of Lead Detail on mobile (`< sm`). */
export function LeadMobileBar({ lead, canUpdate, canConvert, onMoveStage, onConvert }: Props) {
  const tel = telHref(lead.phone);
  const wa = whatsappHref(lead.phone);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
      {tel && (
        <a
          href={tel}
          aria-label={`Call ${lead.name}`}
          className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:bg-slate-100"
        >
          <Phone className="h-4 w-4" />
        </a>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${lead.name}`}
          className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 active:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4" />
        </a>
      )}
      {!lead.isConverted && canUpdate && (
        <div className="flex-1">
          <LeadStageMenu currentStatus={lead.status} label="Stage" onSelect={onMoveStage} />
        </div>
      )}
      {!lead.isConverted && canConvert && (
        <ERPButton size="sm" icon={CheckCircle} onClick={onConvert} className="h-9 flex-1">
          Convert
        </ERPButton>
      )}
    </div>
  );
}
