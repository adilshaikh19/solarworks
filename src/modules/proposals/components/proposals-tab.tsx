"use client";

import { ExternalLink, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { formatDate } from "@/lib/utils";
import type { Parent } from "../../work/validators";
import { rupees, type ProposalRow } from "./types";

const openHref = (p: ProposalRow, parent: Parent) =>
  `/dashboard/proposals/${p.id}?from=${encodeURIComponent(`/dashboard/${parent.entityType}s/${parent.entityId}?tab=proposals`)}`;

const makeColumns = (parent: Parent): Column<ProposalRow>[] => [
  { key: "id", header: "ID & Version", render: (p) => <b className="font-mono">#{p.id.slice(-6).toUpperCase()} · {p.version}</b> },
  { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  { key: "grandTotal", header: "Offer Value (₹)", align: "right", render: (p) => <b>{rupees(p.grandTotal)}</b> },
  { key: "createdAt", header: "Created", render: (p) => formatDate(p.createdAt) },
  {
    key: "action",
    header: "Action",
    align: "right",
    render: (p) => (
      <Link href={openHref(p, parent)} className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-black">
        Open <ExternalLink className="h-3 w-3" />
      </Link>
    ),
  },
];

export function ProposalsTab({ parent, canCreate }: { parent: Parent; canCreate: boolean }) {
  const router = useRouter();
  const { data, loading, error } = useResource<ProposalRow[]>(`/api/proposals?${new URLSearchParams(parent)}`);
  const [creating, setCreating] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function create() {
    setCreating(true);
    setFailure(null);
    try {
      const { id } = await api<{ id: string }>("/api/proposals", { method: "POST", json: parent });
      router.push(`/dashboard/proposals/${id}`);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Could not create the proposal");
      setCreating(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-3.5 py-3 sm:px-5">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
          <FileText className="h-4 w-4 shrink-0" />
          <span className="sm:hidden">Proposals</span>
          <span className="hidden sm:inline">Commercial Offers & Proposals</span>
        </h3>
        {canCreate && (
          <ERPButton size="sm" icon={Plus} loading={creating} onClick={create}>
            <span className="sm:hidden">New Offer</span>
            <span className="hidden sm:inline">New Draft Offer</span>
          </ERPButton>
        )}
      </div>
      <FormAlert message={failure ?? error ?? null} />
      <DataTable
        selectable={false}
        loading={loading && !data}
        loadingRowsCount={2}
        columns={makeColumns(parent)}
        data={data ?? []}
        mobileCard={(p) => (
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[13px] font-bold text-slate-900">
                #{p.id.slice(-6).toUpperCase()} · {p.version}
              </span>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <div>
                <p className="text-[13px] font-bold text-slate-900">{rupees(p.grandTotal)}</p>
                <p className="text-[11px] text-slate-400">{formatDate(p.createdAt)}</p>
              </div>
              <Link
                href={openHref(p, parent)}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-[12px] font-medium text-white"
              >
                <span>Open</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      />
    </section>
  );
}
