"use client";

import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { humanize, timeAgo, toOptions } from "@/lib/format";
import { useSubmit } from "@/lib/use-submit";

export type ActivityRow = { id: string; kind: string; body: string | null; createdAt: string; author: string | null };

const KINDS = toOptions(["note", "call", "email", "whatsapp", "meeting"]);

type Props = { endpoint: string; items: ActivityRow[]; canAdd: boolean; onAdded: () => void };

/** Notes, communications and system events of one record. */
export function Timeline({ endpoint, items, canAdd, onAdded }: Props) {
  const [kind, setKind] = useState("note");
  const { submit, pending, error } = useSubmit(async (v, form) => {
    await api(endpoint, { method: "POST", json: { kind, body: v.body } });
    form.reset();
    onAdded();
  });

  return (
    <section className="h-fit rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="mb-3 text-[13px] font-semibold text-slate-900">Activity & Communication</h2>
      {canAdd && (
        <form onSubmit={submit} className="mb-4 space-y-2">
          <FormAlert message={error} />
          <textarea
            name="body"
            required
            rows={3}
            placeholder="Add a note or log a conversation..."
            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] shadow-2xs focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="w-[150px]">
              <ERPSelect value={kind} onChange={setKind} options={KINDS} className="h-8.5 border-slate-300 bg-white" />
            </div>
            <ERPButton size="sm" type="submit" loading={pending}>
              Add Note
            </ERPButton>
          </div>
        </form>
      )}
      <ul className="space-y-3">
        {items.length === 0 && <li className="text-[12px] text-slate-400">No activity yet.</li>}
        {items.map((a) => (
          <li key={a.id} className="border-l-2 border-slate-200 pl-3">
            <p className="text-[12px] font-semibold text-slate-800">
              {humanize(a.kind)}
              <span className="ml-2 font-normal text-slate-400">
                {a.author ?? "System"} · {timeAgo(a.createdAt)}
              </span>
            </p>
            {a.body && <p className="whitespace-pre-wrap text-[13px] text-slate-600">{a.body}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
