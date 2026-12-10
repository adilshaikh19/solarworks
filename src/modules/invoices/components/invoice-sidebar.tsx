import { Building2, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import type { InvoiceRow } from "./types";
import { Panel } from "./ui";

const TITLE = "mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400";

export function InvoiceSidebar({ invoice }: { invoice: InvoiceRow }) {
  const audit: [string, string][] = [
    ["Created", formatDate(invoice.createdAt)],
    ["Issue Date", formatDate(invoice.issueDate)],
    ["Due Date", formatDate(invoice.dueDate)],
    ["Last Modified", formatDate(invoice.updatedAt)],
  ];
  return (
    <div className="space-y-6">
      <Panel icon={Building2} title="Associated References">
        <div className="space-y-4 text-[12px]">
          <div>
            <div className={TITLE}>Project</div>
            <Link href={`/dashboard/projects/${invoice.projectId}`} className="inline-flex items-center gap-1.5 font-semibold text-[#007aff] hover:underline">
              {invoice.projectName ?? "View Project"} <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <div className={TITLE}>Customer</div>
            <Link href={`/dashboard/customers/${invoice.customerId}`} className="inline-flex items-center gap-1.5 font-semibold text-slate-800 transition-colors hover:text-[#007aff]">
              {invoice.billing.name || "Customer Record"} <ExternalLink className="h-3 w-3 text-slate-400" />
            </Link>
          </div>
        </div>
      </Panel>
      <div className="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50 p-4 text-[11px] text-slate-500">
        <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-700"><Clock className="h-3.5 w-3.5 text-slate-400" />Record Audit</div>
        {audit.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between">
            <span>{label}</span>
            <span className="font-medium text-slate-700">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
