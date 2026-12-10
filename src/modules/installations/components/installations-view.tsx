"use client";

import { HardHat, ListChecks } from "lucide-react";
import { useState } from "react";
import { CatalogView } from "@/components/common/catalog-view";
import type { Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { toOptions } from "@/lib/format";
import { formatDate } from "@/lib/utils";
import type { FieldDef } from "../../contacts/types";
import { statusCell, titleCell } from "../../ops/columns";
import { useProjectOptions } from "../../ops/use-project-options";
import { INSTALLATION_STATUSES, type ChecklistItem, type Readiness } from "../schema";
import { ProjectInstallationTab } from "./project-installation-tab";
import { ReadinessDialog } from "./readiness-dialog";

type WorkOrder = {
  id: string; number: string; title: string; status: string; plannedStart: string | null; plannedEnd: string | null;
  projectName: string | null; assigneeName: string | null; readiness: Readiness; checklist: ChecklistItem[]; readinessPercent: number;
};

const COLUMNS: Column<WorkOrder>[] = [
  { key: "title", header: "Work Order", render: (w) => titleCell(w.title, w.number) },
  { key: "project", header: "Project", render: (w) => w.projectName || "--" },
  { key: "supervisor", header: "Supervisor", render: (w) => w.assigneeName || "--" },
  { key: "planned", header: "Planned", render: (w) => (w.plannedStart ? `${formatDate(w.plannedStart)}${w.plannedEnd ? ` → ${formatDate(w.plannedEnd)}` : ""}` : "--") },
  {
    key: "ready",
    header: "Readiness",
    render: (w) => (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-emerald-500" style={{ width: `${w.readinessPercent}%` }} /></div>
        <span className="text-[11px] text-slate-500">{w.readinessPercent}%</span>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (w) => statusCell(w.status) },
];

export function InstallationsView({ canCreate, canUpdate, projectId }: { canCreate: boolean; canUpdate: boolean; projectId?: string }) {
  const projects = useProjectOptions();
  const [target, setTarget] = useState<WorkOrder | null>(null);
  const [version, setVersion] = useState(0);
  if (projectId) return <ProjectInstallationTab projectId={projectId} canCreate={canCreate} canUpdate={canUpdate} />;
  const fields: FieldDef[] = [
    { name: "title", label: "Title" },
    { name: "projectId", label: "Project", options: projects, required: true },
    { name: "status", label: "Status", options: toOptions(INSTALLATION_STATUSES) },
    { name: "plannedStart", label: "Planned Start", type: "date" },
    { name: "plannedEnd", label: "Planned End", type: "date" },
    { name: "notes", label: "Notes", type: "textarea" },
  ];
  return (
    <>
      <CatalogView<WorkOrder>
        key={version}
        title="Installations"
        noun="Work Order"
        icon={HardHat}
        endpoint="/api/installations"
        columns={COLUMNS}
        fields={fields}
        assignable
        filters={[{ name: "status", label: "All Statuses", options: toOptions(INSTALLATION_STATUSES) }]}
        searchPlaceholder="Search work orders..."
        canCreate={canCreate}
        canUpdate={canUpdate}
        embedded={!!projectId}
        params={projectId ? { projectId } : undefined}
        extra={projectId ? { projectId } : undefined}
        rowActions={(w) => canUpdate && <ERPButton size="sm" variant="secondary" icon={ListChecks} onClick={() => setTarget(w)}>Readiness</ERPButton>}
      />
      {target && <ReadinessDialog id={target.id} title={target.number} readiness={target.readiness} checklist={target.checklist} onClose={() => setTarget(null)} onSaved={() => setVersion((v) => v + 1)} />}
    </>
  );
}
