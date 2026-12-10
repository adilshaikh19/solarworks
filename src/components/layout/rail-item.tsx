import Link from "next/link";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav-config";

type Props = { item: NavItem; active: boolean; collapsed?: boolean; onClick?: () => void };

/** Navigation item supporting both collapsed icon-rail and expanded Zoho-style sidebar row. */
export function RailItem({ item, active, collapsed = false, onClick }: Props) {
  const Icon = item.icon;

  if (collapsed) {
    const content = (
      <>
        <Icon
          className={cn("h-4 w-4 transition-transform duration-150", active ? "text-white" : "text-slate-400 group-hover:text-slate-100")}
          strokeWidth={active ? 2.1 : 1.8}
        />
        <span className={cn("mt-1 w-full truncate text-center text-[10px] leading-tight", active ? "font-semibold text-white" : "font-medium text-slate-400")}>
          {item.label}
        </span>
      </>
    );

    if (!item.ready) {
      return (
        <div title={`${item.label} (coming soon)`} aria-disabled className="flex min-h-[46px] w-[54px] cursor-not-allowed flex-col items-center justify-center rounded-lg px-1 py-1 opacity-35">
          {content}
        </div>
      );
    }

    return (
      <Link
        href={item.href}
        onClick={onClick}
        title={item.label}
        className={cn(
          "group flex min-h-[46px] w-[54px] cursor-pointer flex-col items-center justify-center rounded-lg px-1 py-1 transition-colors duration-150",
          active ? "bg-[#253759] text-white shadow-xs" : "hover:bg-white/[0.07]",
        )}
      >
        {content}
      </Link>
    );
  }

  if (!item.ready) {
    return (
      <div
        title={`${item.label} (coming soon)`}
        aria-disabled
        className="flex h-8.5 cursor-not-allowed items-center gap-2.5 rounded-md px-2.5 text-[13px] text-slate-500 opacity-50"
      >
        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
        <span className="truncate">{item.label}</span>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "group flex h-8.5 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors duration-150",
        active ? "bg-[#253759] font-medium text-white shadow-xs" : "text-slate-300 hover:bg-white/[0.07] hover:text-white",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-slate-400 group-hover:text-white")} strokeWidth={active ? 2.1 : 1.8} />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
