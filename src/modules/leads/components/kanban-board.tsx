"use client";

import { useState } from "react";
import { FormAlert } from "@/components/form/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { cn, formatCurrency } from "@/lib/utils";
import type { BoardProps } from "../../contacts/components/records-view";
import { KanbanCard } from "./kanban-card";
import type { LeadRow } from "./lead-config";

const COLUMNS = [
  { id: "new", title: "New Leads", dot: "bg-blue-500", bg: "bg-[#f8f9fa]" },
  { id: "contacted", title: "Contacted", dot: "bg-amber-500", bg: "bg-amber-50/30" },
  { id: "site-visit", title: "Site Visit", dot: "bg-violet-500", bg: "bg-violet-50/30" },
  { id: "proposal", title: "Proposal", dot: "bg-indigo-500", bg: "bg-indigo-50/30" },
  { id: "negotiation", title: "Negotiation", dot: "bg-pink-500", bg: "bg-pink-50/30" },
  { id: "won", title: "Won", dot: "bg-emerald-600", bg: "bg-emerald-50/30" },
];

/** Pipeline board with optimistic moves, drag-and-drop on desktop, and stage tabs on mobile. */
export function KanbanBoard({ rows, loading, refresh, canMove }: BoardProps<LeadRow> & { canMove: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<Record<string, string>>({});
  const [dragCol, setDragCol] = useState<string | null>(null);
  const [mobileStage, setMobileStage] = useState<string>("new");

  const effectiveRows: LeadRow[] = rows.map((r) => ({ ...r, status: optimistic[r.id] ?? r.status }));

  async function move(id: string, status: string) {
    const lead = effectiveRows.find((l) => l.id === id);
    if (!lead || lead.status === status) return;
    setError(null);
    setOptimistic((prev) => ({ ...prev, [id]: status }));
    try {
      await api(`/api/leads/${id}`, { method: "PATCH", json: { status } });
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not move the lead");
    } finally {
      setOptimistic((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  }

  if (loading) {
    return (
      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  const activeCol = COLUMNS.find((c) => c.id === mobileStage) ?? COLUMNS[0]!;
  const mobileLeads = effectiveRows.filter((l) => l.status === activeCol.id);
  const mobileValue = mobileLeads.reduce((sum, l) => sum + l.estimatedValue, 0);

  return (
    <div className="flex h-full flex-col gap-2.5">
      <FormAlert message={error} />

      {/* Mobile: stage pill tabs + vertical card list */}
      <div className="flex flex-col gap-3 md:hidden">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {COLUMNS.map((col) => {
            const count = effectiveRows.filter((l) => l.status === col.id).length;
            const active = col.id === activeCol.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setMobileStage(col.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
                  active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", col.dot)} />
                <span>{col.title}</span>
                <span className={cn("rounded-full px-1.5 text-[10px] font-bold", active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        {mobileValue > 0 && (
          <p className="text-[12px] font-medium text-slate-500">
            Stage value: <span className="font-semibold text-slate-800">{formatCurrency(mobileValue)}</span>
          </p>
        )}
        <div className="space-y-2.5">
          {mobileLeads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} draggable={canMove} onMoveStage={(s) => move(lead.id, s)} />
          ))}
          {mobileLeads.length === 0 && (
            <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[12px] font-medium text-slate-400">
              No leads in {activeCol.title}
            </div>
          )}
        </div>
      </div>

      {/* Desktop: 6-column drag-and-drop board */}
      <div className="hidden min-h-0 flex-1 gap-4 overflow-x-auto pb-2 md:flex">
        {COLUMNS.map((column) => {
          const leads = effectiveRows.filter((l) => l.status === column.id);
          const value = leads.reduce((sum, l) => sum + l.estimatedValue, 0);
          return (
            <div
              key={column.id}
              onDragOver={(e) => {
                if (!canMove) return;
                e.preventDefault();
                if (dragCol !== column.id) setDragCol(column.id);
              }}
              onDragLeave={() => dragCol === column.id && setDragCol(null)}
              onDrop={(e) => {
                setDragCol(null);
                void move(e.dataTransfer.getData("leadId"), column.id);
              }}
              className={cn(
                "flex w-[280px] shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200 transition-colors",
                column.bg,
                dragCol === column.id && "border-[#007aff] ring-2 ring-[#007aff]/20",
              )}
            >
              <div className="border-b border-slate-200 bg-white/70 px-3 py-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("h-2 w-2 rounded-full", column.dot)} />
                    <h3 className="text-[12px] font-semibold uppercase tracking-wide text-slate-700">{column.title}</h3>
                  </div>
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold leading-none text-slate-600">{leads.length}</span>
                </div>
                {value > 0 && <p className="ml-3.5 text-[11px] font-medium text-slate-500">{formatCurrency(value)}</p>}
              </div>
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
                {leads.map((lead) => (
                  <KanbanCard key={lead.id} lead={lead} draggable={canMove} onMoveStage={(s) => move(lead.id, s)} />
                ))}
                {leads.length === 0 && (
                  <div className="flex h-20 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50/50 text-[11px] font-medium text-slate-400">
                    Drop leads here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
