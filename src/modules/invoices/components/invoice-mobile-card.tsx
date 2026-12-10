"use client";

import { Calendar, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize } from "@/lib/format";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { InvoiceRow } from "./types";

/** Touch-friendly mobile card for Invoices. */
export function InvoiceMobileCard({ invoice, onClick }: { invoice: InvoiceRow; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-2xs active:bg-slate-50"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] font-semibold text-slate-900">{invoice.number}</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">{humanize(invoice.type)}</span>
          <StatusBadge status={invoice.status} />
        </div>
        <p className="truncate text-[13px] font-medium text-slate-800">{invoice.billing.name || "Customer"}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-slate-500">
          {invoice.projectName && <span className="truncate">{invoice.projectName}</span>}
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3 text-slate-400" />
            Due {formatDate(invoice.dueDate)}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="text-right">
          <p className="text-[13.5px] font-bold tabular-nums text-slate-900">{formatCurrency(invoice.grandTotal)}</p>
          <p className="text-[11px] tabular-nums text-amber-700">Bal {formatCurrency(invoice.balanceDue)}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </div>
    </button>
  );
}
