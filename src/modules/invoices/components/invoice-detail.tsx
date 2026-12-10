"use client";

import { AlertCircle, ArrowLeft, Ban, CheckCircle2, IndianRupee, Printer, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { PageLoader } from "@/components/common/page-loader";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { humanize } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ItemsCard } from "./items-card";
import { InvoiceSidebar } from "./invoice-sidebar";
import { PaymentForm } from "./payment-form";
import { PaymentLedger } from "./payment-ledger";
import type { InvoiceRow, PaymentRow } from "./types";

type Props = { id: string; canUpdate: boolean; canDelete: boolean; canPay: boolean };

export function InvoiceDetail({ id, canUpdate, canDelete, canPay }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get("from");
  const backHref = rawFrom?.startsWith("/dashboard/") ? rawFrom : "/dashboard/invoices";
  const invoiceRes = useResource<InvoiceRow>(`/api/invoices/${id}`);
  const paymentsRes = useResource<PaymentRow[]>(`/api/invoices/${id}/payments`);
  const [busy, setBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"delete" | "void" | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const invoice = invoiceRes.data;

  if (!invoice) return <PageLoader error={invoiceRes.error} />;

  const reload = () => { invoiceRes.refresh(); paymentsRes.refresh(); };
  const run = async (task: () => Promise<unknown>, after = reload) => {
    setBusy(true);
    setFailure(null);
    try {
      await task();
      after();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };
  const post = (path: string) => run(() => api(`/api/invoices/${id}/${path}`, { method: "POST" }));

  const metrics: KpiItem[] = [
    { label: "Total Amount", value: formatCurrency(invoice.grandTotal), hint: "Incl. GST & taxes", icon: IndianRupee, tone: "teal" },
    { label: "Total Paid", value: formatCurrency(invoice.amountPaid), hint: "Reconciled payments", icon: CheckCircle2, tone: "green" },
    { label: "Balance Due", value: formatCurrency(invoice.balanceDue), hint: `Due ${formatDate(invoice.dueDate)}`, icon: AlertCircle, tone: invoice.balanceDue > 0 ? "amber" : "slate" },
  ];

  return (
    <div className="-m-4 min-h-screen bg-[#f8fafc] p-3 text-[13px] sm:p-5 lg:-m-6">
      <header className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link href={backHref} title="Back" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-[16px] font-bold tracking-tight text-slate-900 sm:text-[18px]">{invoice.number}</h1>
              <StatusBadge status={invoice.status} />
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{humanize(invoice.type)}</span>
            </div>
            <p className="text-[11.5px] text-slate-500">{invoice.projectName ?? "Project Invoice"} · Due {formatDate(invoice.dueDate)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canUpdate && invoice.status === "draft" && <ERPButton size="sm" icon={Send} loading={busy} onClick={() => void post("issue")}>Issue Invoice</ERPButton>}
          <Link href={`/print/invoices/${id}`} target="_blank">
            <ERPButton variant="secondary" size="sm" icon={Printer}>Print / PDF</ERPButton>
          </Link>
          {canUpdate && invoice.status !== "draft" && invoice.status !== "void" && invoice.amountPaid === 0 && (
            <ERPButton variant="secondary" size="sm" icon={Ban} loading={busy} onClick={() => setConfirmAction("void")}>Void</ERPButton>
          )}
          {canDelete && invoice.status === "draft" && (
            <ERPButton variant="danger" size="sm" icon={Trash2} loading={busy} onClick={() => setConfirmAction("delete")}>Delete</ERPButton>
          )}
        </div>
      </header>
      <FormAlert message={failure} />

      <KpiStrip items={metrics} cols={3} className="mb-4" />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <ItemsCard invoice={invoice} canEdit={canUpdate} onSaved={reload} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {canPay ? <PaymentForm invoice={invoice} onRecorded={reload} /> : <div />}
            <PaymentLedger payments={paymentsRes.data ?? []} />
          </div>
        </div>
        <InvoiceSidebar invoice={invoice} />
      </div>

      <ConfirmDialog
        open={confirmAction === "delete"}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Delete this draft invoice?"
        description="This draft invoice will be permanently removed."
        confirmLabel="Delete"
        variant="danger"
        loading={busy}
        onConfirm={async () => {
          setConfirmAction(null);
          await run(() => api(`/api/invoices/${id}`, { method: "DELETE" }), () => router.push("/dashboard/invoices"));
        }}
      />
      <ConfirmDialog
        open={confirmAction === "void"}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Void this invoice?"
        description="It stays on record for audit, but can no longer be paid."
        confirmLabel="Void Invoice"
        variant="danger"
        loading={busy}
        onConfirm={async () => {
          setConfirmAction(null);
          await post("void");
        }}
      />
    </div>
  );
}
