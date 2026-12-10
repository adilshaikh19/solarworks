"use client";

import { Archive, Download, LayoutGrid, List, MoreVertical, Plus, RefreshCw } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import { ExportButton } from "@/components/common/export-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type Props = {
  slug: string;
  singular: string;
  mode: "list" | "board";
  hasBoard: boolean;
  loading: boolean;
  selectedCount: number;
  canCreate: boolean;
  canDelete?: boolean;
  queryParams: Record<string, string>;
  onModeChange: (mode: "list" | "board") => void;
  onRefresh: () => void;
  onCreate: () => void;
  onArchiveSelected: () => void;
};

/** Right-side action controls for RecordsView: compact overflow menu on mobile, full strip on desktop. */
export function RecordsActions({
  slug,
  singular,
  mode,
  hasBoard,
  loading,
  selectedCount,
  canCreate,
  canDelete,
  queryParams,
  onModeChange,
  onRefresh,
  onCreate,
  onArchiveSelected,
}: Props) {
  const qs = new URLSearchParams({ format: "csv", ...Object.fromEntries(Object.entries(queryParams).filter(([, v]) => v)) });
  const exportHref = `/api/${slug}?${qs.toString()}`;

  return (
    <>
      {hasBoard && (
        <div className="flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
          <ERPButton size="sm" icon={List} aria-label="List view" variant={mode === "list" ? "outline" : "ghost"} onClick={() => onModeChange("list")} />
          <ERPButton size="sm" icon={LayoutGrid} aria-label="Kanban view" variant={mode === "board" ? "outline" : "ghost"} onClick={() => onModeChange("board")} />
        </div>
      )}
      {selectedCount > 0 && canDelete && (
        <ERPButton size="sm" variant="danger" icon={Archive} onClick={onArchiveSelected} className="hidden sm:inline-flex">
          Archive ({selectedCount})
        </ERPButton>
      )}
      <div className="hidden items-center gap-1.5 sm:flex">
        <ExportButton endpoint={`/api/${slug}`} params={queryParams} />
        <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={onRefresh} aria-label="Refresh" />
      </div>
      <div className="sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="More actions"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600"
          >
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={onRefresh} className="gap-2 text-[12px]">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="p-0">
              <a href={exportHref} download className="flex w-full items-center gap-2 px-2 py-1.5 text-[12px]">
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {canCreate && (
        <ERPButton size="sm" icon={Plus} onClick={onCreate} className="hidden sm:inline-flex">
          Add {singular}
        </ERPButton>
      )}
    </>
  );
}
