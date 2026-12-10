import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const TONES = {
  teal: { bar: "bg-teal-600", icon: "bg-teal-50 text-teal-600" },
  green: { bar: "bg-emerald-600", icon: "bg-emerald-50 text-emerald-600" },
  amber: { bar: "bg-amber-500", icon: "bg-amber-50 text-amber-600" },
  violet: { bar: "bg-violet-600", icon: "bg-violet-50 text-violet-600" },
  blue: { bar: "bg-[#007aff]", icon: "bg-blue-50 text-[#007aff]" },
  rose: { bar: "bg-rose-500", icon: "bg-rose-50 text-rose-600" },
  slate: { bar: "bg-slate-400", icon: "bg-slate-100 text-slate-600" },
} as const;

export type KpiTone = keyof typeof TONES;

export type KpiItem = {
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
  icon: LucideIcon;
  tone?: KpiTone;
};

function CardBody({ item }: { item: KpiItem }) {
  const Icon = item.icon;
  const t = TONES[item.tone ?? "teal"];
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn("h-9 w-1 shrink-0 rounded-full", t.bar)} />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-slate-500">{item.label}</p>
            <p className="mt-0.5 truncate text-[19px] font-bold tabular-nums leading-tight text-slate-900 sm:text-[20px]">{item.value}</p>
          </div>
        </div>
        <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", t.icon)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      {item.hint && (
        <div className="mt-2.5 flex items-center gap-1 text-[11px] text-slate-500">
          {item.href && <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
          <span className="truncate">{item.hint}</span>
        </div>
      )}
    </>
  );
}

/** Shared modern accent-bar KPI strip used across Dashboard and list/detail pages. */
export function KpiStrip({ items, cols = 4, className }: { items: KpiItem[]; cols?: 3 | 4; className?: string }) {
  if (items.length === 0) return null;
  const gridCls = cols === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4";
  const cardCls = "flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition-all";

  return (
    <div className={cn("grid gap-3", gridCls, className)}>
      {items.map((item) =>
        item.href ? (
          <Link key={item.label} href={item.href} className={cn(cardCls, "hover:border-slate-300")}>
            <CardBody item={item} />
          </Link>
        ) : (
          <div key={item.label} className={cardCls}>
            <CardBody item={item} />
          </div>
        ),
      )}
    </div>
  );
}
