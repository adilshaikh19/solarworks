"use client";

import type { ReactNode } from "react";
import { humanize } from "@/lib/format";
import { formatCurrency } from "@/lib/utils";
import type { BucketRow } from "../types";

export function ReportCard({ title, subtitle, right, children }: { title: string; subtitle?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-[13.5px] font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-[11.5px] text-slate-500">{subtitle}</p>}
        </div>
        {right}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

const BAR_COLORS: Record<string, string> = {
  teal: "bg-teal-500",
  blue: "bg-[#007aff]",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
};

export function BarBreakdown({
  rows,
  tone = "teal",
  showValue = false,
  empty = "No data in selected period",
}: {
  rows: BucketRow[];
  tone?: keyof typeof BAR_COLORS;
  showValue?: boolean;
  empty?: string;
}) {
  if (rows.length === 0) return <p className="py-6 text-center text-[12.5px] text-slate-400">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.count), 1);
  const color = BAR_COLORS[tone] ?? BAR_COLORS.teal;

  return (
    <div className="space-y-3">
      {rows.map((r) => {
        const pct = Math.round((r.count / max) * 100);
        return (
          <div key={r.label} className="space-y-1">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="truncate font-medium text-slate-700">{humanize(r.label)}</span>
              <span className="shrink-0 tabular-nums text-slate-600">
                <strong className="font-semibold text-slate-900">{r.count}</strong>
                {showValue && r.value !== undefined ? <span className="ml-2 text-slate-400">· {formatCurrency(r.value)}</span> : null}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(pct, 4)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ReportTable({
  headers,
  rows,
  empty = "No records found",
}: {
  headers: { label: string; align?: "left" | "right" }[];
  rows: ReactNode[][];
  empty?: string;
}) {
  if (rows.length === 0) return <p className="py-6 text-center text-[12.5px] text-slate-400">{empty}</p>;
  return (
    <div className="-mx-4 overflow-x-auto">
      <table className="w-full text-left text-[12.5px]">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {headers.map((h) => (
              <th key={h.label} className={`px-4 py-2 ${h.align === "right" ? "text-right" : ""}`}>{h.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((cells, idx) => (
            <tr key={idx} className="hover:bg-slate-50/70">
              {cells.map((cell, cIdx) => (
                <td key={cIdx} className={`px-4 py-2.5 ${headers[cIdx]?.align === "right" ? "text-right tabular-nums" : ""}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
