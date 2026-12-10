"use client";

import { Calendar, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { Pagination } from "@/components/common/pagination";
import { StatusBadge } from "@/components/common/status-badge";
import { humanize, toOptions } from "@/lib/format";
import { useList } from "@/lib/use-list";
import { formatDate } from "@/lib/utils";
import { Assignee, updatedColumn } from "../../contacts/components/contact-columns";
import type { RecordBase } from "../../contacts/types";
import { SURVEY_STATUSES, type WorkKind } from "../constants";

type Row = RecordBase & {
  entityType: string;
  entityId: string;
  parentName: string | null;
  scheduledDate?: string | null;
  recommendedKw?: number | null;
  feasibilityStatus?: string;
};

/** Every site survey in the company. Clicking a row opens `/dashboard/surveys/[id]`. */
export function WorkListView({ kind }: { kind: WorkKind }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data, loading, error, refresh } = useList<Row>(`/api/work-list/${kind}`, { status, page, pageSize });

  const columns: Column<Row>[] = [
    {
      key: "parent",
      header: "For",
      render: (r) => (
        <div className="flex flex-col">
          <span className="max-w-[240px] truncate font-semibold text-slate-900">{r.parentName ?? "Unknown"}</span>
          <span className="text-[11px] capitalize text-slate-500">{r.entityType}</span>
        </div>
      ),
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "detail",
      header: "Scheduled",
      render: (r) => <span className="text-slate-700">{r.scheduledDate ? formatDate(r.scheduledDate) : "Not scheduled"}</span>,
    },
    {
      key: "feasibility",
      header: "Feasibility",
      render: (r) => (
        <span className="text-[12px] font-medium text-slate-700">
          {r.recommendedKw ? `${r.recommendedKw} kW · ` : ""}
          {humanize(r.feasibilityStatus ?? "pending")}
        </span>
      ),
    },
    { key: "assignedTo", header: "Engineer", render: (r) => <Assignee name={r.assigneeName} /> },
    updatedColumn<Row>(),
  ];

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2 sm:px-5">
        <div className="w-[170px]">
          <ERPSelect
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            className="h-8 border-slate-300 bg-white"
            options={[{ value: "", label: "All Statuses" }, ...toOptions(SURVEY_STATUSES).map((o) => ({ ...o, label: humanize(o.value) }))]}
          />
        </div>
        <ERPButton size="sm" variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
      </div>
      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}
      <DataTable
        selectable={false}
        loading={loading && !data}
        columns={columns}
        data={data?.items ?? []}
        onRowClick={(r) => router.push(`/dashboard/surveys/${r.id}`)}
        mobileCard={(r) => (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-[14px] font-semibold text-slate-900">{r.parentName ?? "Unknown"}</h3>
                <p className="text-[11px] capitalize text-slate-500">{r.entityType}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[12px]">
              <Assignee name={r.assigneeName} />
              <span className="flex items-center gap-1 text-[11px] text-slate-500">
                <Calendar className="h-3 w-3" />
                {r.scheduledDate ? formatDate(r.scheduledDate) : "Not scheduled"}
              </span>
            </div>
          </div>
        )}
      />
      <Pagination
        currentPage={page}
        totalPages={data?.pageCount ?? 1}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[20, 50, 100]}
        totalRecords={data?.total ?? 0}
        onPageChange={setPage}
        onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
      />
    </div>
  );
}
