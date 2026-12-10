"use client";

import { Calendar } from "lucide-react";
import Link from "next/link";
import { humanize } from "@/lib/format";
import { formatCurrency, formatDate } from "@/lib/utils";

export type PaymentListRow = {
  id: string;
  amount: number;
  paymentDate: string;
  method: string;
  reference: string | null;
  invoiceId: string;
  invoiceNumber: string;
  customerName: string | null;
  projectId: string;
  projectName: string;
};

/** Touch-friendly mobile card for Payment receipts. */
export function PaymentMobileCard({ row }: { row: PaymentListRow }) {
  return (
    <Link
      href={`/dashboard/invoices/${row.invoiceId}`}
      className="block rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs active:bg-slate-50"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[14px] font-bold tabular-nums text-emerald-700">{formatCurrency(row.amount)}</p>
          <p className="truncate text-[12.5px] font-medium text-slate-900">{row.customerName || "Customer"}</p>
          <p className="truncate text-[11.5px] text-slate-500">{row.projectName}</p>
        </div>
        <span className="shrink-0 rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#007aff]">
          {row.invoiceNumber}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11.5px] text-slate-500">
        <span>{humanize(row.method)}{row.reference ? ` · ${row.reference}` : ""}</span>
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3 text-slate-400" />
          {formatDate(row.paymentDate)}
        </span>
      </div>
    </Link>
  );
}
