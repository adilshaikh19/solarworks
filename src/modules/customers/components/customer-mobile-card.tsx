"use client";

import { CheckSquare, MapPin, MessageCircle, Phone, Square } from "lucide-react";
import type { MobileCardCtx } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { telHref, whatsappHref } from "@/modules/leads/components/lead-stats";
import { Assignee, location } from "../../contacts/components/contact-columns";
import type { ContactRow } from "../../contacts/types";

type Props = { customer: ContactRow; ctx: MobileCardCtx };

/** Touch-first mobile card for Customers with 1-tap Call and WhatsApp. */
export function CustomerMobileCard({ customer, ctx }: Props) {
  const tel = telHref(customer.phone);
  const wa = whatsappHref(customer.phone);
  const CheckIcon = ctx.selected ? CheckSquare : Square;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-3.5 shadow-xs transition-colors active:bg-slate-50",
        ctx.selected ? "border-[#007aff] bg-blue-50/30" : "border-slate-200",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {ctx.selectable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                ctx.onToggleSelect();
              }}
              aria-label={`Select ${customer.name}`}
              className="-ml-1 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400"
            >
              <CheckIcon className={cn("h-4 w-4", ctx.selected ? "text-[#007aff]" : "text-slate-300")} />
            </button>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold text-slate-900">{customer.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-slate-500">
              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{location(customer)}</span>
            </p>
          </div>
        </div>
        <StatusBadge status={customer.status} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5" onClick={(e) => e.stopPropagation()}>
        <div className="flex min-w-0 items-center gap-2">
          <Assignee name={customer.assigneeName} />
          <span className="text-[11px] text-slate-400">{timeAgo(customer.updatedAt)}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {tel && (
            <a
              href={tel}
              aria-label={`Call ${customer.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${customer.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
