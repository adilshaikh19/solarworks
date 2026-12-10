"use client";

import { ArrowLeftRight, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { cn, formatCurrency } from "@/lib/utils";
import type { Item } from "./types";

/** Touch-friendly mobile card for Inventory catalog items. */
export function InventoryMobileCard({
  item, canEdit, onEdit, onStock,
}: {
  item: Item;
  canEdit: boolean;
  onEdit: () => void;
  onStock: () => void;
}) {
  const low = item.reorderLevel > 0 && item.currentStock <= item.reorderLevel;
  return (
    <div
      onClick={() => canEdit && onEdit()}
      className={cn("rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs", canEdit && "cursor-pointer active:bg-slate-50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-slate-500">{item.sku}</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">{item.category}</span>
            <StatusBadge status={item.status} />
          </div>
          <p className="mt-0.5 truncate text-[13.5px] font-semibold text-slate-900">{item.name}</p>
          {item.vendor && <p className="truncate text-[11.5px] text-slate-500">{item.vendor}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className={cn("text-[13.5px] font-bold tabular-nums", low ? "text-rose-600" : "text-slate-900")}>
            {item.currentStock} {item.unit}
          </p>
          <p className="text-[11px] text-slate-500">{formatCurrency(item.costPrice)}</p>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
        <span className="flex items-center gap-1 text-[11.5px] text-slate-500">
          <MapPin className="h-3 w-3 text-slate-400" />
          {item.location || "No location"}
          {low && <span className="ml-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">Low stock</span>}
        </span>
        {canEdit && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onStock(); }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-medium text-slate-700 active:bg-slate-100"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>Stock</span>
          </button>
        )}
      </div>
    </div>
  );
}
