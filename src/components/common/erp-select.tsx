"use client";

import { Check, ChevronsUpDown, Plus, Search, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type SelectOption = string | { value: string | number; label?: string };

type Props = {
  label?: string;
  value?: string | number | null;
  options?: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  /** Optional "+ Add New" footer action inside the dropdown. */
  onCreateNew?: (query: string) => void;
  createLabel?: string;
};

type MenuPos = { top?: number; bottom?: number; left: number; width: number };

function normalize(opt: SelectOption) {
  if (typeof opt === "object") return { value: String(opt.value), label: String(opt.label ?? opt.value) };
  return { value: opt, label: opt };
}

/** Lightweight dropdown with optional search & fixed viewport positioning; escapes overflow-hidden/auto tables. */
export function ERPSelect({
  label,
  value,
  options = [],
  onChange,
  placeholder = "Select...",
  searchable = false,
  disabled = false,
  className,
  onCreateNew,
  createLabel = "Add New",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<MenuPos | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const all = options.map(normalize);
  const current = String(value ?? "");
  const selected = all.find((o) => o.value === current);
  const filtered = all.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  const isNeutral = !selected || selected.value === "" || selected.value === "All";

  const syncPos = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let cbRect = { top: 0, left: 0, bottom: window.innerHeight };
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.transform !== "none" || s.translate !== "none" || s.scale !== "none" || s.rotate !== "none" || s.perspective !== "none" || s.filter !== "none") {
        cbRect = p.getBoundingClientRect();
        break;
      }
    }
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 220 && rect.top > spaceBelow;
    setPos({
      left: rect.left - cbRect.left,
      width: Math.max(rect.width, 200),
      ...(openUp ? { bottom: cbRect.bottom - rect.top + 4 } : { top: rect.bottom + 4 - cbRect.top }),
    });
  };

  useLayoutEffect(() => {
    if (open) syncPos();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === "scroll" && menuRef.current?.contains(e.target as Node)) return;
      syncPos();
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !searchable) return;
    const t = setTimeout(() => searchRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [open, searchable]);

  function pick(v: string) {
    onChange(v);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className={cn("relative w-full", open ? "z-50" : "z-10")} ref={containerRef}>
      {label && <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</label>}

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "group flex h-8.5 w-full items-center justify-between rounded-lg border border-transparent bg-[#f4f5f7] px-3 text-left text-[12px] text-slate-800 shadow-2xs transition-all",
          "hover:border-slate-300 hover:bg-[#eaedf1] focus:border-[#007aff] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-[#007aff] bg-white ring-2 ring-blue-500/10",
          className,
        )}
      >
        <span className={cn("truncate", isNeutral ? "font-normal text-slate-600" : "font-medium text-slate-900")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronsUpDown className="ml-1.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-slate-600" />
      </button>

      {open && !disabled && pos && (
        <div
          ref={menuRef}
          style={{ position: "fixed", top: pos.top, bottom: pos.bottom, left: pos.left, width: pos.width }}
          className="z-[100] flex max-h-60 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-[12px] shadow-xl animate-in fade-in duration-100"
        >
          {searchable && (
            <div className="flex shrink-0 items-center gap-1.5 border-b border-slate-100 bg-slate-50/50 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full bg-transparent text-[12px] text-slate-800 outline-none placeholder:text-slate-400"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="text-slate-400 hover:text-slate-600">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
          <div className="max-h-44 divide-y divide-slate-50 overflow-y-auto py-0.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-2.5 text-center text-[11px] text-slate-400">No matches found</div>
            ) : (
              filtered.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => pick(o.value)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-slate-50",
                    o.value === current ? "bg-blue-50/60 font-semibold text-[#007aff]" : "text-slate-700",
                  )}
                >
                  <span className="truncate">{o.label}</span>
                  {o.value === current && <Check className="ml-2 h-3.5 w-3.5 shrink-0 text-[#007aff]" />}
                </button>
              ))
            )}
          </div>
          {onCreateNew && (
            <button
              type="button"
              onClick={() => {
                const q = query.trim();
                setOpen(false);
                setQuery("");
                onCreateNew(q);
              }}
              className="flex w-full items-center gap-1.5 border-t border-slate-100 bg-slate-50/70 px-3 py-2 text-left text-[12px] font-semibold text-[#007aff] transition-colors hover:bg-blue-50"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{query.trim() ? `Add "${query.trim()}"` : createLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
