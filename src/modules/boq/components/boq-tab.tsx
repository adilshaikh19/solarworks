"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { useList } from "@/lib/use-list";
import { formatCurrency } from "@/lib/utils";
import { BoqDialog } from "./boq-dialog";
import { BoqMobileCard } from "./boq-mobile-card";
import type { BoqRow } from "./types";

const NEXT_HINT: Record<string, { label: string; cls: string }> = {
  draft: { label: "1. Edit & Submit for Review", cls: "text-slate-600" },
  review: { label: "2. Approve BOQ", cls: "text-amber-700 font-medium" },
  approved: { label: "3. Issue Stock / Create PO", cls: "text-[#007aff] font-medium" },
  issued: { label: "Completed", cls: "text-emerald-700" },
};

const COLUMNS: Column<BoqRow>[] = [
  { key: "number", header: "BOQ", render: (b) => <span className="font-mono text-[12px] font-semibold text-slate-900">{b.number}</span> },
  {
    key: "title",
    header: "Title",
    render: (b) => (
      <div className="flex items-center gap-2">
        <span className="font-medium text-slate-800">{b.title}</span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600">{b.version}</span>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (b) => <StatusBadge status={b.status} /> },
  {
    key: "next",
    header: "Next Step",
    render: (b) => {
      const hint = NEXT_HINT[b.status];
      return hint ? <span className={`text-[12px] ${hint.cls}`}>{hint.label}</span> : "—";
    },
  },
  { key: "lines", header: "Items", align: "right", render: (b) => b.items.length },
  { key: "total", header: "Total Cost", align: "right", render: (b) => <span className="font-semibold text-slate-900">{formatCurrency(b.totalCost)}</span> },
];

/** Bill of quantities list + drawer for a project. */
export function BoqTab({ projectId, canCreate, canUpdate, canOrder }: { projectId: string; canCreate: boolean; canUpdate: boolean; canOrder: boolean }) {
  const { data, loading, refresh } = useList<BoqRow>("/api/boq", { projectId, pageSize: 100 });
  const [open, setOpen] = useState<BoqRow | "new" | null>(null);
  const rows = data?.items ?? [];
  const approvedCost = rows.filter((r) => r.status === "approved" || r.status === "issued").reduce((s, r) => s + r.totalCost, 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-500">
          <span className="text-[14px] font-semibold text-slate-900">Bill of Quantities</span>
          <span>· {rows.length} {rows.length === 1 ? "BOQ" : "BOQs"}</span>
          {approvedCost > 0 && <span>· Approved <strong className="font-semibold text-slate-800">{formatCurrency(approvedCost)}</strong></span>}
        </div>
        {canCreate && <ERPButton size="sm" icon={Plus} onClick={() => setOpen("new")}>New BOQ</ERPButton>}
      </div>

      <DataTable
        selectable={false}
        loading={loading && !data}
        columns={COLUMNS}
        data={rows}
        onRowClick={setOpen}
        mobileCard={(b) => <BoqMobileCard boq={b} onClick={() => setOpen(b)} />}
      />

      {open && (
        <BoqDialog
          projectId={projectId}
          boq={open === "new" ? undefined : open}
          canUpdate={canUpdate}
          canOrder={canOrder}
          onClose={() => setOpen(null)}
          onChanged={refresh}
        />
      )}
    </div>
  );
}
