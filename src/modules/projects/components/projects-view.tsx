"use client";

import { Briefcase, Zap } from "lucide-react";
import type { Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency } from "@/lib/utils";
import { Assignee, updatedColumn } from "../../contacts/components/contact-columns";
import { ProjectsBoard } from "./projects-board";
import { ProjectMobileCard } from "./project-mobile-card";
import { RecordsView } from "../../contacts/components/records-view";
import { useCustomerOptions } from "./use-customer-options";
import { PROJECT_FIELDS, STATUS_OPTIONS, type ProjectRow } from "./project-config";

const COLUMNS: Column<ProjectRow>[] = [
  {
    key: "name",
    header: "Project Name & ID",
    render: (p) => (
      <div className="flex flex-col">
        <span className="max-w-[240px] truncate font-semibold text-slate-900">{p.name}</span>
        <span className="font-mono text-[11px] text-slate-400">#{p.id.slice(-6).toUpperCase()}</span>
      </div>
    ),
  },
  { key: "customer", header: "Customer", render: (p) => <span className="font-medium text-slate-700">{p.customerName ?? "Unknown"}</span> },
  { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  {
    key: "size",
    header: "System Size",
    render: (p) => (
      <div className="flex items-center gap-1.5 font-medium text-slate-800">
        <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        {p.systemSize || "0 kW"}
      </div>
    ),
  },
  { key: "value", header: "Contract Value", render: (p) => <span className="font-semibold text-slate-900">{formatCurrency(p.contractValue)}</span> },
  { key: "pm", header: "Project Manager", render: (p) => <Assignee name={p.assigneeName} /> },
  updatedColumn<ProjectRow>(),
];

export function ProjectsView({ canCreate, canUpdate, canDelete }: { canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const customers = useCustomerOptions();
  const fields = [{ name: "customerId", label: "Customer", options: customers, required: true }, ...PROJECT_FIELDS.slice(1)];
  return (
    <RecordsView<ProjectRow>
      icon={Briefcase}
      title="Projects"
      singular="Project"
      slug="projects"
      columns={COLUMNS}
      fields={fields}
      filters={[{ name: "status", label: "Statuses", options: STATUS_OPTIONS }]}
      canCreate={canCreate}
      canDelete={canDelete}
      mobileCard={(project, ctx) => <ProjectMobileCard project={project} ctx={ctx} />}
      board={(props) => <ProjectsBoard {...props} canMove={canUpdate} />}
    />
  );
}
