"use client";

import { MapPin, Phone } from "lucide-react";
import type { MobileCardCtx } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { cn } from "@/lib/utils";

export type Vendor = {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  categories: string | null;
  paymentTermsDays: number;
  leadTimeDays: number;
  rating: number;
  status: string;
};

/** Touch-friendly mobile card for Vendors. */
export function VendorMobileCard({ vendor, onClick }: { vendor: Vendor; ctx?: MobileCardCtx; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn("cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs active:bg-slate-50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-semibold text-slate-900">{vendor.name}</p>
          {vendor.categories && <p className="truncate text-[11.5px] text-slate-500">{vendor.categories}</p>}
        </div>
        <StatusBadge status={vendor.status} />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11.5px] text-slate-500">
        <span className="flex items-center gap-1 truncate">
          <Phone className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{[vendor.contactPerson, vendor.phone].filter(Boolean).join(" · ") || "No contact"}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <MapPin className="h-3 w-3 text-slate-400" />
          {vendor.city || "—"} · {vendor.paymentTermsDays}d / {vendor.leadTimeDays}d
        </span>
      </div>
    </div>
  );
}
