"use client";

import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { SubsidyTrackerRow } from "../subsidy-list";

/** Touch-friendly mobile card for Subsidy Tracker rows. */
export function SubsidyMobileCard({ row, onClick }: { row: SubsidyTrackerRow; onClick: () => void }) {
  const pct = Math.round((row.checklistDone / row.checklistTotal) * 100);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-2xs active:bg-slate-50"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.scheme && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">{row.scheme}</span>}
          {row.applicationId && <span className="font-mono text-[10.5px] text-slate-500">#{row.applicationId}</span>}
        </div>
        <div>
          <p className="truncate text-[13.5px] font-semibold text-slate-900">{row.projectName}</p>
          <p className="truncate text-[11.5px] text-slate-500">
            {row.customerName} {row.systemSize ? `· ${row.systemSize}` : ""}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11.5px]">
          <span className="text-slate-500">Checklist {row.checklistDone}/{row.checklistTotal} ({pct}%)</span>
          <span className="font-semibold text-slate-900">
            {formatCurrency(row.receivedAmount)} / {formatCurrency(row.expectedAmount)}
          </span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}
