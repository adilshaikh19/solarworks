"use client";

import { ChevronRight, Layers, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Role } from "@/core/rbac/roles";
import { cn } from "@/lib/utils";
import { EXTENDED_NAV } from "./nav-config";
import { canSeeNavItem, isNavActive } from "./nav-access";

type Props = { role: Role; onNavigate?: () => void };

/** "More" flyout pinned to the bottom of the rail: secondary modules grouped by category. */
export function MoreMenu({ role, onNavigate }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = EXTENDED_NAV.map((g) => ({ ...g, items: g.items.filter((i) => canSeeNavItem(i, role)) })).filter(
    (g) => g.items.length > 0,
  );
  const moreActive = groups.some((g) => g.items.some((i) => i.ready && isNavActive(pathname, i)));

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        title="More Modules"
        className={cn(
          "group relative flex min-h-[52px] w-[68px] cursor-pointer flex-col items-center justify-center rounded-lg px-1 py-1.5 outline-none transition-all duration-150",
          moreActive ? "bg-white/15 ring-1 ring-white/20" : "hover:bg-white/[0.07]",
        )}
      >
        <MoreHorizontal className={cn("h-5 w-5", moreActive ? "text-white" : "text-slate-400")} strokeWidth={1.8} />
        <span className={cn("mt-1 text-[10px] leading-tight", moreActive ? "font-semibold text-white" : "font-medium text-slate-400")}>
          More
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="right"
        align="end"
        sideOffset={10}
        className="z-50 w-[270px] rounded-xl border border-slate-700 bg-[#162232] p-2 text-slate-100 shadow-xl ring-1 ring-black/40"
      >
        <div className="flex items-center justify-between border-b border-slate-700/60 px-2 py-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Additional Modules</span>
          <Layers className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1 max-h-[380px] space-y-3 overflow-y-auto p-1">
          {groups.map((group) => (
            <div key={group.category} className="space-y-0.5">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{group.category}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.ready && isNavActive(pathname, item);
                const row = cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active ? "bg-white/15 font-semibold text-white" : "text-slate-300",
                );
                const inner = (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Icon className={cn("h-4 w-4", active ? "text-white" : "text-slate-400")} />
                      <span>{item.label}</span>
                    </div>
                    {item.ready ? <ChevronRight className="h-3.5 w-3.5 opacity-50" /> : <span className="text-[9px] uppercase text-slate-500">Soon</span>}
                  </>
                );
                return item.ready ? (
                  <Link key={item.href} href={item.href} onClick={() => { setOpen(false); onNavigate?.(); }} className={cn(row, "hover:bg-white/[0.08] hover:text-white")}>
                    {inner}
                  </Link>
                ) : (
                  <div key={item.href} aria-disabled className={cn(row, "cursor-not-allowed opacity-45")}>
                    {inner}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
