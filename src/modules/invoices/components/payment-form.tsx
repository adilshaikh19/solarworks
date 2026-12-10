"use client";

import { AlertCircle, Wallet } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { toOptions } from "@/lib/format";
import { formatCurrency } from "@/lib/utils";
import { useSubmit } from "@/lib/use-submit";
import { PAYMENT_METHODS } from "../constants";
import type { InvoiceRow } from "./types";
import { FIELD, LABEL, Panel } from "./ui";

export function PaymentForm({ invoice, onRecorded }: { invoice: InvoiceRow; onRecorded: () => void }) {
  const [method, setMethod] = useState("bank_transfer");
  const open = invoice.status !== "draft" && invoice.status !== "void" && invoice.balanceDue > 0;
  const { submit, pending, error } = useSubmit(async (values, form) => {
    await api(`/api/invoices/${invoice.id}/payments`, {
      method: "POST",
      json: { amount: values.amount, method, reference: values.reference || undefined, paymentDate: values.paymentDate || undefined, notes: values.notes || undefined },
    });
    form.reset();
    onRecorded();
  });

  return (
    <Panel icon={Wallet} title="Receive Payment">
      {invoice.status === "draft" && (
        <div className="mb-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>Please issue this invoice before recording client payments.</span>
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <FormAlert message={error} />
        <fieldset disabled={!open || pending} className="space-y-3">
          <div className="space-y-1">
            <label className={LABEL}>Amount ({formatCurrency(invoice.balanceDue)} remaining)</label>
            <input name="amount" type="number" min="0" step="0.01" placeholder="0.00" required className={FIELD} />
          </div>
          <div className="space-y-1">
            <label className={LABEL}>Payment Method</label>
            <ERPSelect value={method} onChange={setMethod} options={toOptions(PAYMENT_METHODS)} disabled={!open} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className={LABEL}>Reference #</label>
              <input name="reference" placeholder="UTR / Chq #" className={FIELD} />
            </div>
            <div className="space-y-1">
              <label className={LABEL}>Date</label>
              <input name="paymentDate" type="date" className={FIELD} />
            </div>
          </div>
          <div className="space-y-1">
            <label className={LABEL}>Notes</label>
            <input name="notes" placeholder="Payment details or memo..." className={FIELD} />
          </div>
          <ERPButton type="submit" loading={pending} disabled={!open} icon={Wallet} className="w-full">Record Payment</ERPButton>
        </fieldset>
      </form>
    </Panel>
  );
}
