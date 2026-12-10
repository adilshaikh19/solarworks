"use client";

import { Plus, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize } from "@/lib/format";
import { useList } from "@/lib/use-list";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CreateInvoiceDialog } from "./create-invoice-dialog";
import { RecordPaymentDrawer } from "./record-payment-drawer";
import type { InvoiceRow } from "./types";

type PaymentRow = {
  id: string; amount: number; paymentDate: string; method: string; reference: string | null;
  notes: string | null; invoiceId: string; invoiceNumber: string;
};

const INVOICE_COLS: Column<InvoiceRow>[] = [
  { key: "number", header: "Invoice", render: (i) => <span className="font-mono text-[12px] font-semibold text-slate-900">{i.number}</span> },
  { key: "type", header: "Type", render: (i) => humanize(i.type) },
  { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
  { key: "due", header: "Due", render: (i) => formatDate(i.dueDate) },
  { key: "total", header: "Total", align: "right", render: (i) => formatCurrency(i.grandTotal) },
  { key: "paid", header: "Paid", align: "right", render: (i) => <span className="text-emerald-700">{formatCurrency(i.amountPaid)}</span> },
  { key: "balance", header: "Balance", align: "right", render: (i) => <span className="font-semibold text-slate-900">{formatCurrency(i.balanceDue)}</span> },
];

const PAYMENT_COLS: Column<PaymentRow>[] = [
  { key: "date", header: "Date", render: (p) => formatDate(p.paymentDate) },
  { key: "amount", header: "Amount", align: "right", render: (p) => <span className="font-semibold text-emerald-700">{formatCurrency(p.amount)}</span> },
  { key: "invoice", header: "Invoice", render: (p) => <span className="font-mono text-[12px] font-semibold text-slate-800">{p.invoiceNumber}</span> },
  { key: "method", header: "Method", render: (p) => humanize(p.method) },
  { key: "ref", header: "Reference / UTR", render: (p) => <span className="font-mono text-[11.5px] text-slate-500">{p.reference || "—"}</span> },
  { key: "notes", header: "Notes", render: (p) => <span className="text-[12px] text-slate-600">{p.notes || "—"}</span> },
];

/** Billing & Payments tab for a single project: summary, invoices, and recorded payments. */
export function InvoicesTab({ projectId, contractValue = 0, canCreate }: { projectId: string; contractValue?: number; canCreate: boolean }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(false);
  const inv = useList<InvoiceRow>("/api/invoices", { projectId, pageSize: 100 });
  const pay = useList<PaymentRow>("/api/payments", { projectId, pageSize: 100 });

  const invoices = inv.data?.items ?? [];
  const receipts = pay.data?.items ?? [];
  const activeInvoices = invoices.filter((i) => i.status !== "void");
  const billed = activeInvoices.reduce((s, i) => s + i.grandTotal, 0);
  const received = activeInvoices.reduce((s, i) => s + i.amountPaid, 0);
  const balance = activeInvoices.reduce((s, i) => s + i.balanceDue, 0);
  const hasOpenInvoice = activeInvoices.some((i) => i.status !== "draft" && i.balanceDue > 0);
  const backToTab = encodeURIComponent(`/dashboard/projects/${projectId}?tab=invoices`);
  const open = (id: string) => router.push(`/dashboard/invoices/${id}?from=${backToTab}`);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-slate-500">
          <span>Contract <strong className="font-semibold text-slate-900">{formatCurrency(contractValue)}</strong></span>
          <span>Billed <strong className="font-semibold text-slate-900">{formatCurrency(billed)}</strong></span>
          <span>Received <strong className="font-semibold text-emerald-700">{formatCurrency(received)}</strong></span>
          <span>Balance <strong className="font-semibold text-amber-700">{formatCurrency(balance)}</strong></span>
        </div>
        {canCreate && (
          <div className="flex items-center gap-2">
            {hasOpenInvoice && (
              <ERPButton size="sm" variant="secondary" icon={Wallet} onClick={() => setPaying(true)}>Record Payment</ERPButton>
            )}
            <ERPButton size="sm" icon={Plus} onClick={() => setCreating(true)}>New Invoice</ERPButton>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-[13px] font-semibold text-slate-900">Invoices ({invoices.length})</h3>
        <DataTable
          selectable={false}
          loading={inv.loading && !inv.data}
          columns={INVOICE_COLS}
          data={invoices}
          onRowClick={(i) => open(i.id)}
          mobileCard={(i) => (
            <button type="button" onClick={() => open(i.id)} className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-left">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-semibold text-slate-900">{i.number}</span>
                  <StatusBadge status={i.status} />
                </div>
                <p className="text-[11.5px] text-slate-500">{humanize(i.type)} · Due {formatDate(i.dueDate)}</p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-bold text-slate-900">{formatCurrency(i.grandTotal)}</p>
                <p className="text-[11px] text-amber-700">Bal {formatCurrency(i.balanceDue)}</p>
              </div>
            </button>
          )}
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-[13px] font-semibold text-slate-900">Payments Received ({receipts.length})</h3>
        <DataTable
          selectable={false}
          loading={pay.loading && !pay.data}
          columns={PAYMENT_COLS}
          data={receipts}
          mobileCard={(p) => (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="space-y-0.5">
                <p className="text-[12.5px] font-semibold text-emerald-700">{formatCurrency(p.amount)}</p>
                <p className="text-[11.5px] text-slate-500">{humanize(p.method)} · {p.invoiceNumber}</p>
                {p.reference && <p className="font-mono text-[11px] text-slate-400">{p.reference}</p>}
              </div>
              <span className="text-[11.5px] text-slate-500">{formatDate(p.paymentDate)}</span>
            </div>
          )}
        />
      </div>

      {creating && <CreateInvoiceDialog projectId={projectId} onClose={() => setCreating(false)} onCreated={open} />}
      {paying && (
        <RecordPaymentDrawer
          invoices={invoices}
          onClose={() => setPaying(false)}
          onRecorded={() => { inv.refresh(); pay.refresh(); }}
        />
      )}
    </div>
  );
}
