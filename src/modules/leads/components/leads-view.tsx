"use client";

import { UserCircle } from "lucide-react";
import type { Column } from "@/components/common/data-table";
import { api } from "@/lib/api-client";
import { humanize } from "@/lib/format";
import { formatCurrency } from "@/lib/utils";
import { contactColumns, location, updatedColumn } from "../../contacts/components/contact-columns";
import { RecordsView } from "../../contacts/components/records-view";
import { KanbanBoard } from "./kanban-board";
import { LEAD_FIELDS, PRIORITY_OPTIONS, SOURCE_OPTIONS, STAGE_OPTIONS, type LeadRow } from "./lead-config";
import { LeadMobileCard } from "./lead-mobile-card";
import { LeadRowActions } from "./lead-row-actions";
import { PriorityBadge } from "./priority-badge";

const FILTERS = [
  { name: "status", label: "Stages", options: STAGE_OPTIONS },
  { name: "priority", label: "Priorities", options: PRIORITY_OPTIONS },
  { name: "source", label: "Sources", options: SOURCE_OPTIONS },
];

export function LeadsView({ canCreate, canUpdate, canDelete }: { canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const moveStage = async (id: string, status: string, refresh: () => void) => {
    await api(`/api/leads/${id}`, { method: "PATCH", json: { status } });
    refresh();
  };

  const columns = (refresh: () => void): Column<LeadRow>[] => [
    ...contactColumns<LeadRow>("Lead Name & Contact"),
    {
      key: "priority",
      header: "Priority & Source",
      render: (l) => (
        <div className="flex items-center gap-1.5">
          <PriorityBadge priority={l.priority} />
          <span className="text-[11px] text-slate-500">{humanize(l.source)}</span>
        </div>
      ),
    },
    {
      key: "location",
      header: "Location & Size",
      render: (l) => (
        <div className="flex flex-col text-[12px]">
          <span className="font-medium text-slate-800">
            {l.systemSize || (l.estimatedValue ? formatCurrency(l.estimatedValue) : "--")}
          </span>
          <span className="max-w-[150px] truncate text-[11px] text-slate-500">{location(l)}</span>
        </div>
      ),
    },
    updatedColumn<LeadRow>(),
    {
      key: "actions",
      header: "",
      align: "right",
      render: (l) => <LeadRowActions lead={l} canMove={canUpdate} onMoveStage={(id, s) => moveStage(id, s, refresh)} />,
    },
  ];

  return (
    <RecordsView<LeadRow>
      icon={UserCircle}
      title="Leads"
      singular="Lead"
      slug="leads"
      columns={columns}
      fields={LEAD_FIELDS}
      filters={FILTERS}
      canCreate={canCreate}
      createHref="/dashboard/leads/new"
      canDelete={canDelete}
      mobileCard={(lead, ctx, refresh) => (
        <LeadMobileCard
          lead={lead}
          ctx={ctx}
          canMove={canUpdate}
          onMoveStage={(id, s) => moveStage(id, s, refresh)}
        />
      )}
      board={(props) => <KanbanBoard {...props} canMove={canUpdate} />}
    />
  );
}
