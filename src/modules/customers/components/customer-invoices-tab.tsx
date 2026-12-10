"use client";

import { ExternalLink, ReceiptText } from "lucide-react";
import Link from "next/link";
import { DataTable, type Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { humanize } from "@/lib/format";
import { useList } from "@/lib/use-list";
import { formatCurrency, formatDate } from "@/lib/utils";

type InvoiceRow = {
  id: string;
  number: string;
  type: string;
  status: string;
  grandTotal: number;
  balanceDue: number;
  dueDate: string;
};

const COLUMNS: Column<InvoiceRow>[] = [
  { key: "number", header: "Invoice #", render: (r) => <span className="font-mono font-semibold text-slate-900">{r.number}</span> },
  { key: "type", header: "Type", render: (r) => <span className="text-slate-600">{humanize(r.type)}</span> },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  { key: "grandTotal", header: "Total", align: "right", render: (r) => <span className="font-semibold">{formatCurrency(r.grandTotal)}</span> },
  { key: "balanceDue", header: "Balance Due", align: "right", render: (r) => <span className={r.balanceDue > 0 ? "font-semibold text-amber-700" : "text-slate-500"}>{formatCurrency(r.balanceDue)}</span> },
  { key: "dueDate", header: "Due Date", render: (r) => formatDate(r.dueDate) },
  {
    key: "action",
    header: "",
    align: "right",
    render: (r) => (
      <Link href={`/dashboard/invoices/${r.id}`} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50">
        Open <ExternalLink className="h-3 w-3" />
      </Link>
    ),
  },
];

/** Invoices raised for this customer across all projects. */
export function CustomerInvoicesTab({ customerId }: { customerId: string }) {
  const { data, loading, error } = useList<InvoiceRow>("/api/invoices", { customerId, pageSize: 50 });
  const rows = data?.items ?? [];

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-3.5 py-3 sm:px-5">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
          <ReceiptText className="h-4 w-4 text-[#007aff]" />
          <span>Invoices & Billing</span>
        </h3>
      </div>
      {error && <div className="p-3"><FormAlert message={error} /></div>}
      <DataTable
        selectable={false}
        loading={loading && !data}
        loadingRowsCount={2}
        columns={COLUMNS}
        data={rows}
        mobileCard={(r) => (
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[13px] font-bold text-slate-900">{r.number}</p>
                <p className="text-[11px] text-slate-500">{humanize(r.type)} • Due {formatDate(r.dueDate)}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <div>
                <p className="text-[13px] font-bold text-slate-900">{formatCurrency(r.grandTotal)}</p>
                {r.balanceDue > 0 && <p className="text-[11px] font-medium text-amber-700">Due: {formatCurrency(r.balanceDue)}</p>}
              </div>
              <Link href={`/dashboard/invoices/${r.id}`} className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white">
                Open <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      />
    </section>
  );
}
