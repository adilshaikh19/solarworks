"use client";

import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { BoqRow } from "./types";

/** Touch-friendly BOQ card for mobile screens. */
export function BoqMobileCard({ boq, onClick }: { boq: BoqRow; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors active:bg-slate-50"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] font-semibold text-slate-900">{boq.number}</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600">{boq.version}</span>
          <StatusBadge status={boq.status} />
        </div>
        <p className="truncate text-[13px] font-medium text-slate-800">{boq.title}</p>
        <p className="text-[11.5px] text-slate-500">
          {boq.items.length} {boq.items.length === 1 ? "item" : "items"} · <span className="font-semibold text-slate-800">{formatCurrency(boq.totalCost)}</span>
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}
