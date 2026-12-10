"use client";

import { Wallet } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api-client";
import { toOptions } from "@/lib/format";
import { useSubmit } from "@/lib/use-submit";
import { formatCurrency } from "@/lib/utils";
import { PAYMENT_METHODS } from "../constants";
import type { InvoiceRow } from "./types";

type Props = { invoices: InvoiceRow[]; onClose: () => void; onRecorded: () => void };

/** Bottom drawer to record a payment against any issued/partial invoice of the project. */
export function RecordPaymentDrawer({ invoices, onClose, onRecorded }: Props) {
  const payable = invoices.filter((i) => i.status !== "draft" && i.status !== "void" && i.balanceDue > 0);
  const [invoiceId, setInvoiceId] = useState(payable[0]?.id ?? "");
  const [method, setMethod] = useState("bank_transfer");
  const selected = payable.find((i) => i.id === invoiceId);

  const { submit, pending, error } = useSubmit(async (values) => {
    if (!invoiceId) throw new Error("Select an invoice first");
    await api(`/api/invoices/${invoiceId}/payments`, {
      method: "POST",
      json: {
        amount: values.amount,
        method,
        reference: values.reference || undefined,
        paymentDate: values.paymentDate || undefined,
        notes: values.notes || undefined,
      },
    });
    onRecorded();
    onClose();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <DialogTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <Wallet className="h-4 w-4 text-emerald-600" />
            <span>Record Payment</span>
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3.5 bg-white p-5">
          <FormAlert message={error} />
          <div className="space-y-1">
            <Label className="text-[11.5px] font-medium text-slate-600">Invoice</Label>
            <ERPSelect
              value={invoiceId}
              onChange={setInvoiceId}
              placeholder="Select issued invoice..."
              options={payable.map((i) => ({ value: i.id, label: `${i.number} — Due ${formatCurrency(i.balanceDue)}` }))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-[11.5px] font-medium text-slate-600">
                Amount {selected ? `(max ${formatCurrency(selected.balanceDue)})` : ""}
              </Label>
              <Input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" className="h-9 border-slate-300" />
            </div>
            <div className="space-y-1">
              <Label className="text-[11.5px] font-medium text-slate-600">Payment Method</Label>
              <ERPSelect value={method} onChange={setMethod} options={toOptions(PAYMENT_METHODS)} className="h-9 border-slate-300 bg-white" />
            </div>
            <div className="space-y-1">
              <Label className="text-[11.5px] font-medium text-slate-600">Reference / UTR #</Label>
              <Input name="reference" placeholder="UTR / Chq / Loan Ref" className="h-9 border-slate-300" />
            </div>
            <div className="space-y-1">
              <Label className="text-[11.5px] font-medium text-slate-600">Payment Date</Label>
              <Input name="paymentDate" type="date" className="h-9 border-slate-300" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[11.5px] font-medium text-slate-600">Notes</Label>
            <Input name="notes" placeholder="e.g. Token advance, 2nd tranche, loan disbursement..." className="h-9 border-slate-300" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <ERPButton variant="secondary" onClick={onClose} disabled={pending}>Cancel</ERPButton>
            <ERPButton type="submit" icon={Wallet} loading={pending} disabled={!invoiceId}>Save Payment</ERPButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
