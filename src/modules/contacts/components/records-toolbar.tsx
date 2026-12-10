"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { FilterSheet, parseCsv, toggleCsv } from "@/components/common/filter-sheet";
import { SearchInput } from "@/components/common/search-input";
import { cn } from "@/lib/utils";
import type { Option } from "../types";

export type FilterDef = { name: string; label: string; options: Option[] };

type Props = {
  search: string;
  onSearch: (value: string) => void;
  filters: FilterDef[];
  values: Record<string, string>;
  onFilter: (name: string, value: string) => void;
  onClear: () => void;
  filterOpen: boolean;
  onToggleFilter: () => void;
  /** Right-side actions (view switcher, refresh, export, create) rendered on the same row. */
  actions?: React.ReactNode;
};

/** Single-row Zoho-style command bar: Filter toggle, Search, and right-side actions. */
export function RecordsToolbar({ search, onSearch, filters, values, onFilter, onClear, filterOpen, onToggleFilter, actions }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const chips = filters.flatMap((f) =>
    parseCsv(values[f.name]).map((val) => ({
      name: f.name,
      value: val,
      label: f.options.find((o) => o.value === val)?.label ?? val,
    })),
  );
  const activeCount = chips.length;

  const handleFilterClick = () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      onToggleFilter();
    } else {
      setSheetOpen(true);
    }
  };

  return (
    <div className="border-b border-slate-200 bg-white px-3 py-2 sm:px-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={handleFilterClick}
            aria-expanded={filterOpen}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
              filterOpen || activeCount > 0
                ? "border-blue-200 bg-blue-50 text-[#007aff]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filter</span>
            {activeCount > 0 && (
              <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </button>

          <SearchInput
            value={search}
            onChange={onSearch}
            placeholder="Search name, phone, email, city..."
            wrapperClassName="min-w-0 flex-1 sm:max-w-[260px]"
            className="h-8 w-full sm:w-full"
          />
        </div>

        {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
      </div>

      {activeCount > 0 && (
        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 md:hidden">
          {chips.map((c) => (
            <button
              key={`${c.name}:${c.value}`}
              type="button"
              onClick={() => onFilter(c.name, toggleCsv(values[c.name], c.value))}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#007aff]"
            >
              <span>{c.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" onClick={onClear} className="shrink-0 px-1.5 text-[11px] font-medium text-slate-500 underline">
            Clear all
          </button>
        </div>
      )}

      <FilterSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        filters={filters}
        values={values}
        onFilter={onFilter}
        onClear={onClear}
      />
    </div>
  );
}
