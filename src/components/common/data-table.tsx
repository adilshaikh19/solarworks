"use client";

import { CheckSquare, Search, Square } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: "left" | "center" | "right";
};

export type MobileCardCtx = {
  selected: boolean;
  selectable: boolean;
  onToggleSelect: () => void;
};

type Props<T> = {
  columns: Column<T>[];
  data: T[];
  keyField?: string;
  loading?: boolean;
  loadingRowsCount?: number;
  selectedIds?: string[];
  selectable?: boolean;
  emptyState?: React.ReactNode;
  headerRightContent?: React.ReactNode;
  mobileCard?: (row: T, ctx: MobileCardCtx) => React.ReactNode;
  onSelectRow?: (id: string) => void;
  onSelectAll?: () => void;
  onRowClick?: (row: T) => void;
};

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" } as const;
const cell = (isLast: boolean) => cn("px-3.5", !isLast && "border-r border-slate-100");

function Check({ on }: { on: boolean }) {
  const Icon = on ? CheckSquare : Square;
  return <Icon className={cn("h-4 w-4", on ? "text-[#007aff]" : "text-slate-300")} />;
}

function EmptyState() {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center justify-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <Search className="h-6 w-6 text-slate-400" />
      </div>
      <p className="text-[14px] font-medium text-slate-700">No records found</p>
      <p className="mt-1 text-[12px] text-slate-400">Try adjusting your search criteria or filters.</p>
    </div>
  );
}

/** Generic table used by every list page: selection, skeleton loading, empty state. */
export function DataTable<T extends object>({
  columns,
  data,
  keyField = "id",
  loading = false,
  loadingRowsCount = 8,
  selectedIds = [],
  selectable = true,
  emptyState,
  headerRightContent,
  mobileCard,
  onSelectRow,
  onSelectAll,
  onRowClick,
}: Props<T>) {
  const idOf = (row: T) => String((row as Record<string, unknown>)[keyField]);
  const allSelected = !loading && data.length > 0 && data.every((r) => selectedIds.includes(idOf(r)));
  const colSpan = columns.length + (selectable ? 1 : 0);

  return (
    <div className="min-h-0 flex-1 overflow-auto bg-white">
      {mobileCard && (
        <div className="space-y-2.5 bg-slate-50/70 p-3 md:hidden">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-16 rounded-md" />
                </div>
                <Skeleton className="h-3.5 w-44" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            ))
          ) : data.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center">
              {emptyState ?? <EmptyState />}
            </div>
          ) : (
            data.map((row) => {
              const id = idOf(row);
              return (
                <div key={id} onClick={() => onRowClick?.(row)} className={cn(onRowClick && "cursor-pointer")}>
                  {mobileCard(row, {
                    selected: selectedIds.includes(id),
                    selectable,
                    onToggleSelect: () => onSelectRow?.(id),
                  })}
                </div>
              );
            })
          )}
        </div>
      )}

      <table className={cn("w-full whitespace-nowrap text-left", mobileCard && "hidden md:table")}>
        <thead className="sticky top-0 z-10 border-b border-slate-200 bg-[#f8fafc] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            {selectable && (
              <th className="w-10 border-r border-slate-100 px-3.5 py-2.5">
                <button type="button" onClick={onSelectAll} aria-label="Select all" className="flex items-center justify-center">
                  <Check on={allSelected} />
                </button>
              </th>
            )}
            {columns.map((col, i) => {
              const isLast = i === columns.length - 1;
              return (
                <th key={col.key} className={cn("py-2.5", cell(isLast), ALIGN[col.align ?? "left"], col.headerClassName)}>
                  {isLast && headerRightContent ? (
                    <div className="flex items-center justify-between gap-2">
                      <span>{col.header}</span>
                      {headerRightContent}
                    </div>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-[13px]">
          {loading ? (
            Array.from({ length: loadingRowsCount }).map((_, r) => (
              <tr key={r} className="border-b border-slate-100">
                {selectable && (
                  <td className="border-r border-slate-100 px-3.5 py-3">
                    <Skeleton className="h-4 w-4 rounded" />
                  </td>
                )}
                {columns.map((col, c) => (
                  <td key={col.key} className={cn("py-3", cell(c === columns.length - 1))}>
                    <Skeleton className="h-4 w-24" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-16 text-center text-slate-400">
                {emptyState ?? <EmptyState />}
              </td>
            </tr>
          ) : (
            data.map((row, r) => {
              const id = idOf(row);
              const selected = selectedIds.includes(id);
              return (
                <tr
                  key={id}
                  onClick={() => onRowClick?.(row)}
                  className={cn("group transition-colors hover:bg-[#f8fafc]", onRowClick && "cursor-pointer", selected && "bg-blue-50/40")}
                >
                  {selectable && (
                    <td className="border-r border-slate-100 px-3.5 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <button type="button" onClick={() => onSelectRow?.(id)} aria-label="Select row" className="flex items-center justify-center">
                        <Check on={selected} />
                      </button>
                    </td>
                  )}
                  {columns.map((col, c) => (
                    <td key={col.key} className={cn("py-2.5", cell(c === columns.length - 1), ALIGN[col.align ?? "left"], col.className)}>
                      {col.render ? col.render(row, r) : String((row as Record<string, unknown>)[col.key] ?? "--")}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
