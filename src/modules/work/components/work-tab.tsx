"use client";

import { ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { humanize } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { formatDate } from "@/lib/utils";
import type { WorkKind } from "../constants";
import type { Parent } from "../validators";
import { SurveyDrawer } from "./survey-form";
import { WORK_CONFIG, type SurveyRow } from "./work-config";

type Props = { kind: WorkKind; parent: Parent; canCreate: boolean; canUpdate: boolean; onChanged: () => void; defaultAddress?: string };

/** Site surveys attached to one lead/customer, opening into the full `/dashboard/surveys/[id]` page. */
export function WorkTab({ kind, parent, canCreate, onChanged, defaultAddress }: Props) {
  const config = WORK_CONFIG[kind];
  const { data, loading, error, refresh } = useResource<SurveyRow[]>(`/api/work/${kind}?${new URLSearchParams(parent)}`);
  const [scheduling, setScheduling] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-slate-900">{config.tab}</h2>
        {canCreate && (
          <ERPButton size="sm" icon={Plus} onClick={() => setScheduling(true)}>
            Schedule Survey
          </ERPButton>
        )}
      </div>
      {error && <p className="text-[13px] text-destructive">{error}</p>}
      {loading && !data ? (
        <div className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : data?.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 py-8 text-center">
          <p className="text-[12px] text-slate-500">No {config.tab.toLowerCase()} scheduled yet.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data?.map((row) => (
            <li key={row.id} className="rounded-lg border border-slate-200 p-3.5 transition-colors hover:bg-slate-50/40">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={row.status} />
                  <span className="text-[12px] font-medium text-slate-500">{row.assigneeName ?? "Unassigned"}</span>
                </div>
                <Link
                  href={`/dashboard/surveys/${row.id}?from=${encodeURIComponent(`/dashboard/${parent.entityType}s/${parent.entityId}?tab=${kind}`)}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>Open</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-2.5 sm:flex sm:flex-wrap sm:gap-6">
                <div className="min-w-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Visit Date</dt>
                  <dd className="text-[12px] font-semibold text-slate-800">{row.scheduledDate ? formatDate(row.scheduledDate) : "--"}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Recommended</dt>
                  <dd className="text-[12px] font-semibold text-slate-800">{row.recommendedKw ? `${row.recommendedKw} kW` : "--"}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Feasibility</dt>
                  <dd className="text-[12px] font-semibold text-slate-800">{humanize(row.feasibilityStatus ?? "pending")}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
      {scheduling && (
        <SurveyDrawer
          parent={parent}
          defaultAddress={defaultAddress}
          onClose={() => setScheduling(false)}
          onSaved={() => { setScheduling(false); refresh(); onChanged(); }}
        />
      )}
    </section>
  );
}
