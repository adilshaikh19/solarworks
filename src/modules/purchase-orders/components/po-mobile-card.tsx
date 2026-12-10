"use client";

import { Calendar, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PoRow } from "./types";

/** Touch-friendly mobile card for Purchase Orders. */
export function PoMobileCard({ po, onClick }: { po: PoRow; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-2xs active:bg-slate-50"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] font-semibold text-slate-900">{po.number}</span>
          <StatusBadge status={po.status} />
        </div>
        <p className="truncate text-[13px] font-medium text-slate-800">{po.vendorName ?? "Unknown vendor"}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-slate-500">
          <span>{po.items.length} {po.items.length === 1 ? "item" : "items"}</span>
          {po.expectedDate && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-slate-400" />
              {formatDate(po.expectedDate)}
            </span>
          )}
          <span className="font-semibold text-slate-900">{formatCurrency(po.grandTotal)}</span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}
