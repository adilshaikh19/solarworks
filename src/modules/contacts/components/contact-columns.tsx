import type { Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { timeAgo } from "@/lib/format";
import { getInitials } from "@/lib/utils";
import type { ContactRow, RecordBase } from "../types";

export function Assignee({ name }: { name: string | null }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-[10px] font-bold text-slate-700">
        {name ? getInitials(name) : "?"}
      </div>
      <span className="max-w-[130px] truncate font-medium text-slate-800">{name ?? "Unassigned"}</span>
    </div>
  );
}

export const location = (r: ContactRow) => [r.city, r.state].filter(Boolean).join(", ") || "No location";

/** Name/contact, status and assignee: the first columns of every record table. */
export function contactColumns<R extends ContactRow>(nameHeader: string): Column<R>[] {
  return [
    {
      key: "name",
      header: nameHeader,
      render: (r) => (
        <div className="flex flex-col">
          <span className="max-w-[220px] truncate font-semibold text-slate-900">{r.name}</span>
          <span className="mt-0.5 text-[11px] text-slate-500">{[r.email, r.phone].filter(Boolean).join(" • ")}</span>
        </div>
      ),
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "assignedTo", header: "Assigned To", render: (r) => <Assignee name={r.assigneeName} /> },
  ];
}

export function updatedColumn<R extends RecordBase>(): Column<R> {
  return {
    key: "updatedAt",
    header: "Updated",
    align: "right",
    render: (r) => <span className="text-[11px] font-medium text-slate-500">{timeAgo(r.updatedAt)}</span>,
  };
}
