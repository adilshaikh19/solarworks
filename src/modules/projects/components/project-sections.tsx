"use client";

import {
  BadgePercent, CheckSquare, ClipboardList, FolderOpen, Hammer, Landmark, LayoutList,
  PackageCheck, ReceiptText, ShieldCheck, Wrench, type LucideIcon,
} from "lucide-react";
import { BoqTab } from "../../boq/components/boq-tab";
import { Timeline, type ActivityRow } from "../../contacts/components/timeline";
import { FilesTab } from "../../files/components/files-tab";
import { InstallationsView } from "../../installations/components/installations-view";
import { InvoicesTab } from "../../invoices/components/invoices-tab";
import { AdminTab } from "../../project-admin/components/admin-tabs";
import { MaterialsTab } from "../../project-admin/components/materials-tab";
import { PurchaseOrdersTab } from "../../purchase-orders/components/purchase-orders-tab";
import { ServiceView } from "../../service-requests/components/service-view";
import { TasksView } from "../../tasks/components/tasks-view";
import type { ProjectTabAccess } from "./project-access";
import type { ProjectRow } from "./project-config";
import { ProjectOverview } from "./project-overview";

export type ProjectNavSection = {
  id: string;
  label: string;
  icon: LucideIcon;
  node: React.ReactNode;
};

type BuildParams = {
  id: string;
  endpoint: string;
  project: ProjectRow;
  activities: ActivityRow[];
  canUpdate: boolean;
  access: ProjectTabAccess;
  onRefreshActivities: () => void;
};

/** Builds the role-gated left-navigation sections for a Project workspace. */
export function buildProjectSections({
  id, endpoint, project, activities, canUpdate, access, onRefreshActivities,
}: BuildParams): ProjectNavSection[] {
  return ([
    {
      id: "overview",
      label: "Overview",
      icon: LayoutList,
      node: (
        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <ProjectOverview project={project} />
          <Timeline endpoint={`${endpoint}/activities`} items={activities} canAdd={canUpdate} onAdded={onRefreshActivities} />
        </div>
      ),
    },
    access.tasks.read && {
      id: "tasks",
      label: "Tasks",
      icon: CheckSquare,
      node: <TasksView projectId={id} canCreate={access.tasks.create} canUpdate={access.tasks.update} />,
    },
    access.boq.read && {
      id: "boq",
      label: "BOQ",
      icon: ClipboardList,
      node: <BoqTab projectId={id} canCreate={access.boq.create} canUpdate={access.boq.update} canOrder={access.purchaseOrders.create} />,
    },
    (access.purchaseOrders.read || access.inventory.read) && {
      id: "supply",
      label: "Procurement & Stock",
      icon: PackageCheck,
      node: (
        <div className="space-y-4">
          {access.purchaseOrders.read && <PurchaseOrdersTab projectId={id} />}
          <MaterialsTab projectId={id} canIssue={access.inventory.update} />
        </div>
      ),
    },
    access.installations.read && {
      id: "installations",
      label: "Installation",
      icon: Hammer,
      node: <InstallationsView projectId={id} canCreate={access.installations.create} canUpdate={access.installations.update} />,
    },
    {
      id: "subsidy",
      label: "Subsidy",
      icon: BadgePercent,
      node: <AdminTab projectId={id} kind="subsidy" canUpdate={canUpdate} />,
    },
    {
      id: "loan",
      label: "Loan",
      icon: Landmark,
      node: <AdminTab projectId={id} kind="loan" canUpdate={canUpdate} />,
    },
    {
      id: "insurance",
      label: "Insurance",
      icon: ShieldCheck,
      node: <AdminTab projectId={id} kind="insurance" canUpdate={canUpdate} />,
    },
    access.invoices.read && {
      id: "invoices",
      label: "Billing & Payments",
      icon: ReceiptText,
      node: <InvoicesTab projectId={id} contractValue={project.contractValue} canCreate={access.invoices.create} />,
    },
    access.service.read && {
      id: "service",
      label: "Service",
      icon: Wrench,
      node: <ServiceView projectId={id} canCreate={access.service.create} canUpdate={access.service.update} />,
    },
    {
      id: "documents",
      label: "Documents",
      icon: FolderOpen,
      node: <FilesTab parent={{ entityType: "project", entityId: id }} canUpdate={canUpdate} onChanged={onRefreshActivities} />,
    },
  ] as (ProjectNavSection | false)[]).filter((s): s is ProjectNavSection => !!s);
}
