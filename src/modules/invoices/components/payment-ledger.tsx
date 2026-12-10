import { Clock, CreditCard } from "lucide-react";
import { humanize } from "@/lib/format";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PaymentRow } from "./types";
import { Panel } from "./ui";

export function PaymentLedger({ payments }: { payments: PaymentRow[] }) {
  return (
    <Panel icon={CreditCard} title="Payment Ledger" aside={<span className="text-[11px] font-medium text-slate-400">{payments.length} Records</span>}>
      <div className="max-h-[320px] divide-y divide-slate-100 overflow-y-auto">
        {payments.length === 0 ? (
          <div className="py-12 text-center text-[12px] italic text-slate-400">No payments have been recorded for this invoice yet.</div>
        ) : (
          payments.map((p) => (
            <div key={p.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-slate-900">{formatCurrency(p.amount)}</span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" />{formatDate(p.paymentDate)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600">
                <span className="font-medium">{humanize(p.method)}</span>
                {p.reference && <span className="font-mono text-[10px] text-slate-500">Ref: {p.reference}</span>}
              </div>
              {p.notes && <p className="mt-1 text-[11px] italic text-slate-500">{p.notes}</p>}
            </div>
          ))
        )}
      </div>
    </Panel>
  );
}
