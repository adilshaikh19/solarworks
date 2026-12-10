"use client";

import { Zap } from "lucide-react";
import Link from "next/link";
import { StatusBoard } from "@/components/common/status-board";
import { api } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import type { BoardProps } from "../../contacts/components/records-view";
import { Assignee } from "../../contacts/components/contact-columns";
import type { ProjectRow } from "./project-config";

const COLUMNS = [
  { id: "planning", title: "Planning", dot: "bg-blue-500" },
  { id: "procurement", title: "Procurement", dot: "bg-amber-500" },
  { id: "installation", title: "Installation", dot: "bg-violet-500" },
  { id: "completed", title: "Completed", dot: "bg-emerald-500" },
  { id: "on_hold", title: "On Hold", dot: "bg-slate-400" },
];

/** Projects by status; dropping a card changes the project's status. */
export function ProjectsBoard({ rows, loading, refresh, canMove }: BoardProps<ProjectRow> & { canMove: boolean }) {
  return (
    <StatusBoard
      columns={COLUMNS}
      rows={rows}
      loading={loading}
      canMove={canMove}
      onMove={async (p, status) => { await api(`/api/projects/${p.id}`, { method: "PATCH", json: { status } }); refresh(); }}
      renderCard={(p, draggable) => (
        <Link key={p.id} href={`/dashboard/projects/${p.id}`} draggable={draggable} onDragStart={(e) => e.dataTransfer.setData("rowId", p.id)} className="flex shrink-0 flex-col gap-2 rounded-md border border-slate-200 bg-white p-2.5 shadow-sm hover:border-[#007aff] hover:shadow">
          <h4 className="truncate text-[13px] font-semibold text-slate-800">{p.name}</h4>
          <p className="truncate text-[11px] text-slate-500">{p.customerName}</p>
          <div className="flex items-center gap-2 text-[11px]">
            {p.systemSize && <span className="flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600"><Zap className="h-3 w-3 text-orange-500" />{p.systemSize}</span>}
            {p.contractValue > 0 && <span className="font-semibold text-slate-700">{formatCurrency(p.contractValue)}</span>}
          </div>
          <div className="border-t border-slate-100 pt-2 text-[10px]"><Assignee name={p.assigneeName} /></div>
        </Link>
      )}
    />
  );
}
