"use client";

import { Activity } from "lucide-react";
import { humanize, timeAgo } from "@/lib/format";
import type { ActivityRow } from "./timeline";

const SYSTEM_SET = new Set(["created", "updated", "status_changed", "assigned", "archived", "converted"]);

const EVENT_TONE: Record<string, string> = {
  created: "bg-blue-50 text-[#007aff] border-blue-200",
  converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  status_changed: "bg-violet-50 text-violet-700 border-violet-200",
  assigned: "bg-teal-50 text-teal-700 border-teal-200",
  archived: "bg-rose-50 text-rose-700 border-rose-200",
  updated: "bg-slate-100 text-slate-700 border-slate-200",
};

/** Read-only system audit timeline (status changes, assignments, conversions, edits). */
export function ActivityLogPanel({ items }: { items: ActivityRow[] }) {
  const logs = items.filter((a) => SYSTEM_SET.has(a.kind));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Activity className="h-4 w-4 text-slate-500" />
        <h2 className="text-[13.5px] font-semibold text-slate-900">Activity Log ({logs.length})</h2>
      </div>
      {logs.length === 0 ? (
        <p className="py-6 text-center text-[12.5px] text-slate-400">No system activity recorded yet.</p>
      ) : (
        <ul className="space-y-3">
          {logs.map((a) => (
            <li key={a.id} className="flex items-start gap-3 border-l-2 border-slate-200 pl-3.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${EVENT_TONE[a.kind] ?? EVENT_TONE.updated}`}>
                    {humanize(a.kind)}
                  </span>
                  <span className="text-[11.5px] text-slate-400">
                    {a.author ?? "System"} · {timeAgo(a.createdAt)}
                  </span>
                </div>
                {a.body && <p className="mt-1 whitespace-pre-wrap text-[13px] text-slate-700">{a.body}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
