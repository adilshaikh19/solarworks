"use client";

import { Check, ChevronDown, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { parseCsv, toggleCsv, type FilterConfig } from "./filter-sheet";

type Props = {
  open: boolean;
  filters: FilterConfig[];
  values: Record<string, string>;
  onFilter: (name: string, value: string) => void;
  onClear: () => void;
};

/** Zoho-style inline left multi-select filter sidebar for desktop tables. */
export function FilterPanel({ open, filters, values, onFilter, onClear }: Props) {
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const activeCount = filters.reduce((sum, f) => sum + parseCsv(values[f.name]).length, 0);
  const q = query.trim().toLowerCase();

  return (
    <aside
      aria-hidden={!open}
      className={cn(
        "hidden shrink-0 flex-col overflow-hidden bg-[#f4f6f9] transition-all duration-200 ease-out md:flex",
        open ? "w-[240px] border-r border-slate-200 opacity-100" : "pointer-events-none w-0 border-r-0 opacity-0",
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 px-3.5 py-2.5">
        <span className="text-[12px] font-semibold text-slate-800">Filter By</span>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="text-[11px] font-medium text-[#007aff] hover:underline">
            Reset ({activeCount})
          </button>
        )}
      </div>

      <div className="border-b border-slate-200/80 px-3 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search filters..."
            className="h-7 w-full rounded-md border border-slate-200 bg-white pl-8 pr-2 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-[#007aff] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2.5 py-2">
        {filters.map((f) => {
          const opts = q
            ? f.options.filter((o) => o.label.toLowerCase().includes(q) || f.label.toLowerCase().includes(q))
            : f.options;
          if (q && opts.length === 0) return null;
          const isClosed = collapsed[f.name] && !q;
          const selected = parseCsv(values[f.name]);

          return (
            <div key={f.name} className="border-b border-slate-200/70 pb-2 last:border-b-0">
              <button
                type="button"
                onClick={() => setCollapsed((c) => ({ ...c, [f.name]: !c[f.name] }))}
                className="flex w-full items-center justify-between rounded px-1 py-1.5 text-left text-[12px] font-semibold text-slate-700 hover:bg-slate-200/50"
              >
                <span className="flex items-center gap-1.5">
                  {isClosed ? <ChevronRight className="h-3.5 w-3.5 text-slate-400" /> : <ChevronDown className="h-3.5 w-3.5 text-slate-400" />}
                  <span>{f.label}</span>
                </span>
                {selected.length > 0 && (
                  <span className="rounded-full bg-blue-50 px-1.5 text-[10px] font-bold text-[#007aff]">
                    {selected.length}
                  </span>
                )}
              </button>

              {!isClosed && (
                <div className="mt-0.5 space-y-0.5 pl-2">
                  {opts.map((opt) => {
                    const active = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onFilter(f.name, toggleCsv(values[f.name], opt.value))}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[12px] transition-colors",
                          active ? "bg-blue-100/70 font-medium text-[#007aff]" : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border",
                            active ? "border-[#007aff] bg-[#007aff] text-white" : "border-slate-300 bg-white",
                          )}
                        >
                          {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
