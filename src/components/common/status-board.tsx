"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { FormAlert } from "@/components/form/form-alert";
import { cn } from "@/lib/utils";

type Column = { id: string; title: string; dot: string };

type Props<R extends { id: string; status: string }> = {
  columns: Column[];
  rows: R[];
  loading: boolean;
  canMove: boolean;
  /** Persist the move; throw to show an error. */
  onMove: (row: R, status: string) => Promise<void>;
  renderCard: (row: R, draggable: boolean) => React.ReactNode;
};

/** Drag-and-drop columns keyed by status. Dropping a card on a column calls `onMove`. */
export function StatusBoard<R extends { id: string; status: string }>({ columns, rows, loading, canMove, onMove, renderCard }: Props<R>) {
  const [error, setError] = useState<string | null>(null);

  async function drop(id: string, status: string) {
    const row = rows.find((r) => r.id === id);
    if (!row || row.status === status) return;
    setError(null);
    try { await onMove(row, status); } catch (e) { setError(e instanceof Error ? e.message : "Could not move it"); }
  }

  if (loading) return <Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin text-[#007aff]" />;
  return (
    <div className="flex h-full flex-col gap-2">
      <FormAlert message={error} />
      <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto pb-2">
        {columns.map((column) => {
          const items = rows.filter((r) => r.status === column.id);
          return (
            <div
              key={column.id}
              onDragOver={(e) => canMove && e.preventDefault()}
              onDrop={(e) => void drop(e.dataTransfer.getData("rowId"), column.id)}
              className="flex w-[280px] shrink-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-slate-50/60"
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-white/60 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className={cn("h-2 w-2 rounded-full", column.dot)} />
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-slate-700">{column.title}</h3>
                </div>
                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold leading-none text-slate-600">{items.length}</span>
              </div>
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
                {items.map((r) => renderCard(r, canMove))}
                {items.length === 0 && <div className="flex h-20 items-center justify-center rounded border border-dashed border-slate-300 text-[11px] font-medium text-slate-400">Drop here</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
