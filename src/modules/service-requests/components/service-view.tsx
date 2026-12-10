"use client";

import { LifeBuoy } from "lucide-react";
import { useState } from "react";
import { CatalogView } from "@/components/common/catalog-view";
import type { Column } from "@/components/common/data-table";
import { humanize, toOptions } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { formatDate } from "@/lib/utils";
import { RecordFormDialog } from "../../contacts/components/record-form-dialog";
import { RecordsView } from "../../contacts/components/records-view";
import type { FieldDef } from "../../contacts/types";
import { priorityCell, statusCell, titleCell } from "../../ops/columns";
import { useProjectOptions } from "../../ops/use-project-options";
import { PRIORITIES } from "../../tasks/schema";
import { SERVICE_STATUSES } from "../schema";
import { ServiceMobileCard, type ServiceTicket } from "./service-mobile-card";

const COLUMNS: Column<ServiceTicket>[] = [
  { key: "title", header: "Ticket", render: (t) => titleCell(t.title, t.number) },
  { key: "category", header: "Category", render: (t) => humanize(t.category) },
  { key: "project", header: "Project", render: (t) => t.projectName || "--" },
  { key: "assignee", header: "Assigned To", render: (t) => t.assigneeName || "--" },
  { key: "priority", header: "Priority", render: (t) => priorityCell(t.priority) },
  { key: "scheduled", header: "Scheduled", render: (t) => (t.scheduledAt ? formatDate(t.scheduledAt) : "--") },
  { key: "status", header: "Status", render: (t) => statusCell(t.status) },
];

export function ServiceView({ canCreate, canUpdate, projectId }: { canCreate: boolean; canUpdate: boolean; projectId?: string }) {
  const projects = useProjectOptions();
  const categories = useResource<{ name: string }[]>("/api/masters?category=service_category");
  const [editing, setEditing] = useState<{ row: ServiceTicket; refresh: () => void } | null>(null);

  const all: FieldDef[] = [
    { name: "title", label: "Title", required: true },
    { name: "projectId", label: "Project", options: projects },
    { name: "category", label: "Category", masterCategory: "service_category" },
    { name: "priority", label: "Priority", options: toOptions(PRIORITIES) },
    { name: "status", label: "Status", options: toOptions(SERVICE_STATUSES) },
    { name: "source", label: "Source", masterCategory: "service_source" },
    { name: "scheduledAt", label: "Scheduled For", type: "date" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "resolution", label: "Resolution", type: "textarea" },
  ];
  const fields = projectId ? all.filter((f) => f.name !== "projectId") : all;
  const filters = [
    { name: "status", label: "Status", options: toOptions(SERVICE_STATUSES) },
    { name: "priority", label: "Priority", options: toOptions(PRIORITIES) },
    { name: "category", label: "Category", options: (categories.data ?? []).map((c) => ({ value: c.name, label: c.name })) },
  ];

  if (projectId) {
    return (
      <CatalogView<ServiceTicket>
        title="Service Requests"
        noun="Ticket"
        icon={LifeBuoy}
        endpoint="/api/service-requests"
        columns={COLUMNS}
        fields={fields}
        assignable
        filters={filters.map((f) => ({ ...f, label: `All ${f.label}` }))}
        searchPlaceholder="Search tickets..."
        canCreate={canCreate}
        canUpdate={canUpdate}
        embedded
        params={{ projectId }}
        extra={{ projectId }}
      />
    );
  }

  return (
    <>
      <RecordsView<ServiceTicket>
        icon={LifeBuoy}
        title="Service & AMC"
        singular="Ticket"
        slug="service-requests"
        columns={COLUMNS}
        fields={fields}
        filters={filters}
        canCreate={canCreate}
        onRowClick={canUpdate ? (row, refresh) => setEditing({ row, refresh }) : undefined}
        mobileCard={(ticket, ctx, refresh) => (
          <ServiceMobileCard ticket={ticket} ctx={ctx} onClick={() => canUpdate && setEditing({ row: ticket, refresh })} />
        )}
      />
      {editing && (
        <RecordFormDialog
          title={`Edit ${editing.row.number}`}
          endpoint="/api/service-requests"
          fields={fields}
          record={editing.row}
          onClose={() => setEditing(null)}
          onSaved={editing.refresh}
        />
      )}
    </>
  );
}
