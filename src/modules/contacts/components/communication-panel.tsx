"use client";

import { Mail, MessageCircle, Phone, StickyNote, Users } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { humanize, timeAgo } from "@/lib/format";
import { useSubmit } from "@/lib/use-submit";
import { cn } from "@/lib/utils";
import type { ActivityRow } from "./timeline";

const COMM_KINDS = ["note", "call", "whatsapp", "email", "meeting"] as const;
const COMM_SET = new Set<string>(COMM_KINDS);

const KIND_ICON: Record<string, typeof StickyNote> = {
  note: StickyNote,
  call: Phone,
  whatsapp: MessageCircle,
  email: Mail,
  meeting: Users,
};

const KIND_STYLE: Record<string, string> = {
  note: "bg-amber-50 text-amber-700 border-amber-200",
  call: "bg-blue-50 text-[#007aff] border-blue-200",
  whatsapp: "bg-emerald-50 text-emerald-700 border-emerald-200",
  email: "bg-violet-50 text-violet-700 border-violet-200",
  meeting: "bg-teal-50 text-teal-700 border-teal-200",
};

export function CommunicationPanel({
  endpoint,
  items,
  canAdd,
  onAdded,
}: {
  endpoint: string;
  items: ActivityRow[];
  canAdd: boolean;
  onAdded: () => void;
}) {
  const [kind, setKind] = useState<(typeof COMM_KINDS)[number]>("note");
  const [filter, setFilter] = useState<string>("all");
  const { submit, pending, error } = useSubmit(async (v, form) => {
    await api(endpoint, { method: "POST", json: { kind, body: v.body } });
    form.reset();
    onAdded();
  });

  const comms = items.filter((a) => COMM_SET.has(a.kind));
  const shown = filter === "all" ? comms : comms.filter((a) => a.kind === filter);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[13.5px] font-semibold text-slate-900">Communication ({comms.length})</h2>
        <div className="flex flex-wrap gap-1">
          {["all", ...COMM_KINDS].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                filter === f ? "bg-[#007aff] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {f === "all" ? "All" : humanize(f)}
            </button>
          ))}
        </div>
      </div>

      {canAdd && (
        <form onSubmit={submit} className="mb-4 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <FormAlert message={error} />
          <div className="flex flex-wrap gap-1.5">
            {COMM_KINDS.map((k) => {
              const Icon = KIND_ICON[k]!;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    kind === k ? "border-[#007aff] bg-blue-50 text-[#007aff]" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{humanize(k)}</span>
                </button>
              );
            })}
          </div>
          <textarea
            name="body"
            required
            rows={2}
            placeholder={`Log ${humanize(kind).toLowerCase()} details...`}
            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] shadow-2xs focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15"
          />
          <div className="flex justify-end">
            <ERPButton size="sm" type="submit" loading={pending}>Log {humanize(kind)}</ERPButton>
          </div>
        </form>
      )}

      <ul className="space-y-2.5">
        {shown.length === 0 && <li className="py-4 text-center text-[12px] text-slate-400">No communication logged yet.</li>}
        {shown.map((a) => {
          const Icon = KIND_ICON[a.kind] ?? StickyNote;
          return (
            <li key={a.id} className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/40 p-3">
              <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md border", KIND_STYLE[a.kind] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-slate-800">
                  {humanize(a.kind)}
                  <span className="ml-2 font-normal text-slate-400">{a.author ?? "System"} · {timeAgo(a.createdAt)}</span>
                </p>
                {a.body && <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-slate-600">{a.body}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
