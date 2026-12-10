"use client";

import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { SearchHit } from "@/app/api/search/route";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Role } from "@/core/rbac/roles";
import { useDebounced } from "@/lib/use-debounced";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import { canSeeNavItem } from "./nav-access";
import { NAV_SECTIONS } from "./nav-config";

const KIND_STYLE: Record<string, string> = {
  Lead: "bg-blue-50 text-[#007aff]",
  Customer: "bg-emerald-50 text-emerald-700",
  Project: "bg-teal-50 text-teal-700",
  Invoice: "bg-violet-50 text-violet-700",
  Task: "bg-amber-50 text-amber-700",
  Inventory: "bg-slate-100 text-slate-700",
  Page: "bg-slate-100 text-slate-600",
};

export function GlobalSearch({ role }: { role: Role }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const debounced = useDebounced(query, 220);
  const trimmed = debounced.trim();
  const { data, loading } = useResource<{ hits: SearchHit[] }>(
    open && trimmed.length >= 2 ? `/api/search?q=${encodeURIComponent(trimmed)}` : null,
  );
  const hits = open && trimmed.length >= 2 ? (data?.hits ?? []) : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pages = NAV_SECTIONS.flatMap((s) => s.items)
    .filter((i) => canSeeNavItem(i, role) && (!query.trim() || i.label.toLowerCase().includes(query.trim().toLowerCase())))
    .slice(0, query.trim() ? 4 : 6)
    .map<SearchHit>((i) => ({ id: i.href, title: i.label, subtitle: i.href, kind: "Page", href: i.href }));

  const items = [...hits, ...pages];

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, Math.max(items.length - 1, 0))); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && items[active]) { e.preventDefault(); go(items[active].href); }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Global search"
        className="flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 text-[12px] text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700 sm:w-56 md:w-64"
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="hidden flex-1 truncate text-left sm:inline">Search anything...</span>
        <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 md:inline">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setQuery(""); setActive(0); } }}>
        <DialogContent className="top-[18%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
          <DialogTitle className="sr-only">Global Search</DialogTitle>
          <div className="flex items-center gap-2.5 border-b border-slate-200 px-3.5 py-3">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              onKeyDown={onKeyDown}
              placeholder="Search leads, customers, projects, invoices, tasks, pages..."
              className="w-full bg-transparent text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[360px] overflow-y-auto p-1.5">
            {items.length === 0 ? (
              <p className="py-8 text-center text-[12.5px] text-slate-400">No matching records or pages found.</p>
            ) : (
              items.map((item, idx) => (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => go(item.href)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                    active === idx ? "bg-blue-50/70" : "hover:bg-slate-50",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold", KIND_STYLE[item.kind] ?? KIND_STYLE.Page)}>
                      {item.kind}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-900">{item.title}</p>
                      <p className="truncate text-[11px] text-slate-400">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
