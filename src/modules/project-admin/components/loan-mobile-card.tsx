"use client";

import { ChevronRight, Landmark } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { LoanTrackerRow } from "../loans-list";

/** Touch-friendly mobile card for Loans & Financing rows. */
export function LoanMobileCard({ row, onClick }: { row: LoanTrackerRow; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-2xs active:bg-slate-50"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.financier && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">
              <Landmark className="h-2.5 w-2.5" />
              {row.financier}
            </span>
          )}
        </div>
        <p className="truncate text-[13.5px] font-semibold text-slate-900">{row.projectName}</p>
        <p className="truncate text-[11.5px] text-slate-500">
          {row.customerName}{row.systemSize ? ` · ${row.systemSize}` : ""}
        </p>
        <div className="flex items-center justify-between pt-0.5 text-[11.5px]">
          <span className="text-slate-500">
            {row.interestRate > 0 ? `${row.interestRate}%` : "—"} · {row.tenureMonths > 0 ? `${row.tenureMonths}m` : "—"}
          </span>
          <span className="font-semibold text-slate-900">
            {formatCurrency(row.amount)}
            {row.estimatedEmi > 0 ? ` · EMI ${formatCurrency(row.estimatedEmi)}` : ""}
          </span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}
