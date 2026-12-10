"use client";

import { useRouter } from "next/navigation";
import { DataTable, type Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { useList } from "@/lib/use-list";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PoRow } from "./types";

const COLUMNS: Column<PoRow>[] = [
  { key: "number", header: "PO", render: (p) => <span className="font-mono text-[12px] font-semibold">{p.number}</span> },
  { key: "vendor", header: "Vendor", render: (p) => p.vendorName ?? "--" },
  { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  { key: "expected", header: "Expected", render: (p) => (p.expectedDate ? formatDate(p.expectedDate) : "--") },
  { key: "total", header: "Total", align: "right", render: (p) => formatCurrency(p.grandTotal) },
];

/** Purchase orders raised for one project. Create them from BOQ or Procurement. */
export function PurchaseOrdersTab({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { data, loading } = useList<PoRow>("/api/purchase-orders", { projectId, pageSize: 100 });
  const rows = data?.items ?? [];
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-[12.5px] text-slate-500">
        <span className="text-[14px] font-semibold text-slate-900">Purchase Orders</span>
        <span>· {rows.length} {rows.length === 1 ? "PO" : "POs"}</span>
      </div>
      <DataTable
        selectable={false}
        loading={loading && !data}
        columns={COLUMNS}
        data={rows}
        onRowClick={(p) => router.push(`/dashboard/purchase-orders/${p.id}?from=${encodeURIComponent(`/dashboard/projects/${projectId}?tab=supply`)}`)}
      />
    </div>
  );
}
