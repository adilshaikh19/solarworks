"use client";

import { ArrowLeft, Check, Printer, Save } from "lucide-react";
import Link from "next/link";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { StatusBadge } from "@/components/common/status-badge";
import { toOptions } from "@/lib/format";
import { formatCurrency } from "@/lib/utils";
import { PROPOSAL_STATUSES } from "../constants";
import type { ProposalRow } from "./types";

export type SaveState = "idle" | "dirty" | "saving" | "saved";

type Props = {
  proposal: ProposalRow;
  backHref: string;
  clientName: string;
  firmName: string;
  capacityKW: number;
  grandTotal: number;
  status: string;
  save: SaveState;
  canEdit: boolean;
  onSave: () => void;
  onStatus: (status: string) => void;
};

/** Flush Zoho-style Proposal header (desktop actions + mobile compact header). */
export function ProposalHeader(props: Props) {
  const { proposal, backHref, save, canEdit } = props;
  const saveLabel = save === "saving" ? "Saving..." : save === "saved" ? "Saved" : "Save Proposal";

  return (
    <header className="flex items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <Link
          href={backHref}
          aria-label="Back"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h1 className="truncate text-[16px] font-bold tracking-tight text-slate-900 sm:text-[18px]">
              Proposal #{proposal.id.slice(-6).toUpperCase()}
            </h1>
            <StatusBadge status={props.status} />
            {props.firmName && (
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 sm:inline">
                {props.firmName}
              </span>
            )}
            {save === "dirty" && (
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                Unsaved
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-[12px]">
            {props.clientName} • {props.capacityKW} kW • {formatCurrency(props.grandTotal)}
          </p>
        </div>
      </div>

      {/* Mobile compact print button */}
      <Link
        href={`/print/proposals/${proposal.id}`}
        target="_blank"
        aria-label="Preview & Print"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 sm:hidden"
      >
        <Printer className="h-4 w-4" />
      </Link>

      {/* Desktop actions */}
      <div className="hidden shrink-0 items-center gap-2 sm:flex">
        <div className="w-[136px]">
          <ERPSelect
            value={props.status}
            disabled={!canEdit}
            options={toOptions(PROPOSAL_STATUSES)}
            className="h-8 border-slate-300 bg-white text-[12px]"
            onChange={props.onStatus}
          />
        </div>
        <Link
          href={`/print/proposals/${proposal.id}`}
          target="_blank"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-3.5 w-3.5 text-slate-500" />
          <span>Preview / Print</span>
        </Link>
        {canEdit && (
          <ERPButton
            size="sm"
            icon={save === "saved" ? Check : Save}
            loading={save === "saving"}
            onClick={props.onSave}
            className={save === "saved" ? "bg-emerald-600 hover:bg-emerald-700" : undefined}
          >
            {saveLabel}
          </ERPButton>
        )}
      </div>
    </header>
  );
}
