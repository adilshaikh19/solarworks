"use client";

import { ClipboardList, ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { useList } from "@/lib/use-list";
import { formatCurrency } from "@/lib/utils";
import { Assignee } from "../../contacts/components/contact-columns";
import { RecordFormDialog } from "../../contacts/components/record-form-dialog";
import { PROJECT_FIELDS, type ProjectRow } from "../../projects/components/project-config";

type Props = { customerId: string; canCreate: boolean };

const COLUMNS: Column<ProjectRow>[] = [
  { key: "name", header: "Project Name", render: (p) => <span className="font-semibold text-slate-900">{p.name}</span> },
  { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  { key: "systemSize", header: "Size", render: (p) => <span className="text-slate-700">{p.systemSize || "--"}</span> },
  { key: "contractValue", header: "Contract Value", align: "right", render: (p) => <span className="font-semibold">{formatCurrency(p.contractValue)}</span> },
  { key: "assignedTo", header: "Manager", render: (p) => <Assignee name={p.assigneeName} /> },
  {
    key: "action",
    header: "",
    align: "right",
    render: (p) => (
      <Link href={`/dashboard/projects/${p.id}`} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50">
        Open <ExternalLink className="h-3 w-3" />
      </Link>
    ),
  },
];

/** Projects linked to this customer (supports repeat/expansion orders). */
export function CustomerProjectsTab({ customerId, canCreate }: Props) {
  const { data, loading, error, refresh } = useList<ProjectRow>("/api/projects", { customerId, pageSize: 50 });
  const [creating, setCreating] = useState(false);
  const rows = data?.items ?? [];
  const createFields = PROJECT_FIELDS.filter((f) => !f.readOnly);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-3.5 py-3 sm:px-5">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
          <ClipboardList className="h-4 w-4 text-[#007aff]" />
          <span>Solar Projects</span>
        </h3>
        {canCreate && (
          <ERPButton size="sm" icon={Plus} onClick={() => setCreating(true)}>
            New Project
          </ERPButton>
        )}
      </div>
      {error && <div className="p-3"><FormAlert message={error} /></div>}
      <DataTable
        selectable={false}
        loading={loading && !data}
        loadingRowsCount={2}
        columns={COLUMNS}
        data={rows}
        mobileCard={(p) => (
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-900">{p.name}</p>
                <p className="mt-0.5 text-[12px] text-slate-500">
                  {p.systemSize || "--"} • {formatCurrency(p.contractValue)}
                </p>
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <Assignee name={p.assigneeName} />
              <Link href={`/dashboard/projects/${p.id}`} className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white">
                Open <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      />
      {creating && (
        <RecordFormDialog
          title="New Project"
          endpoint="/api/projects"
          fields={createFields}
          record={null}
          extra={{ customerId }}
          onClose={() => setCreating(false)}
          onSaved={refresh}
        />
      )}
    </section>
  );
}
