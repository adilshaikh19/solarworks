"use client";

import { Archive, ArrowLeft, ChevronRight, Edit2, MoreVertical, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { PageLoader } from "@/components/common/page-loader";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { cn, formatCurrency } from "@/lib/utils";
import type { DetailPermissions } from "../../contacts/components/record-detail";
import { RecordFormDialog } from "../../contacts/components/record-form-dialog";
import { type ActivityRow } from "../../contacts/components/timeline";
import type { ProjectTabAccess } from "./project-access";
import { PROJECT_FIELDS, STATUS_OPTIONS, type ProjectRow } from "./project-config";
import { buildProjectSections } from "./project-sections";

/** Zoho/Masters-style Project workspace with left section sidebar (desktop) & section picker (mobile). */
export function ProjectDetail({ id, canUpdate, canDelete, access }: DetailPermissions & { id: string; access: ProjectTabAccess }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get("from");
  const backHref = rawFrom?.startsWith("/dashboard/") ? rawFrom : "/dashboard/projects";
  const endpoint = `/api/projects/${id}`;
  const record = useResource<ProjectRow>(endpoint);
  const history = useResource<ActivityRow[]>(`${endpoint}/activities`);
  const [section, setSection] = useState(() => searchParams.get("tab") ?? "overview");
  const [editing, setEditing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const reload = () => { record.refresh(); history.refresh(); };
  const run = async (task: () => Promise<unknown>) => {
    setFailure(null);
    try { await task(); reload(); } catch (e) { setFailure(e instanceof Error ? e.message : "Something went wrong"); }
  };

  const project = record.data;
  if (!project) return <PageLoader error={record.error} />;

  const sections = buildProjectSections({
    id, endpoint, project, activities: history.data ?? [], canUpdate, access, onRefreshActivities: history.refresh,
  });

  const active = sections.find((s) => s.id === section) ?? sections[0]!;
  const metaBits = [project.systemSize, formatCurrency(project.contractValue), project.assigneeName ? `PM: ${project.assigneeName}` : null].filter(Boolean);

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f8fafc] lg:-m-6">
      <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link href={backHref} aria-label="Back" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="truncate text-[16px] font-bold tracking-tight text-slate-900 sm:text-[18px]">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 truncate text-[11px] text-slate-500 sm:text-[12px]">
              <Link href={`/dashboard/customers/${project.customerId}`} className="font-medium text-[#007aff] hover:underline">
                {project.customerName ?? "Customer"}
              </Link>
              <span>• {metaBits.join(" • ")}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
          {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)} aria-label="Edit" />}
          {canDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="More" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600">
                <MoreVertical className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => setConfirmArchive(true)} className="gap-2 text-[12px] text-red-600">
                  <Archive className="h-3.5 w-3.5" /><span>Archive</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {canUpdate && (
            <div className="w-[150px]">
              <ERPSelect value={project.status} options={STATUS_OPTIONS} className="h-8 border-slate-300 bg-white text-[12px]" onChange={(status) => void run(() => api(endpoint, { method: "PATCH", json: { status } }))} />
            </div>
          )}
          {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>Edit</ERPButton>}
          {canDelete && <ERPButton size="sm" variant="danger" icon={Archive} onClick={() => setConfirmArchive(true)}>Archive</ERPButton>}
        </div>
      </header>

      <div className="hidden shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-4 py-1.5 text-[11.5px] md:flex">
        <span className="mr-1.5 font-semibold uppercase tracking-wider text-slate-400">Flow:</span>
        {([
          ["boq", "1. BOQ"],
          ["supply", "2. Procurement & Stock"],
          ["installations", "3. Installation"],
          ["subsidy", "4. Subsidy"],
          ["invoices", "5. Billing & Payments"],
        ] as const)
          .filter(([sid]) => sections.some((s) => s.id === sid))
          .map(([sid, label], idx) => (
            <span key={sid} className="flex items-center gap-1">
              {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
              <button
                type="button"
                onClick={() => setSection(sid)}
                className={cn(
                  "rounded-md px-2 py-0.5 font-medium transition-colors",
                  active.id === sid ? "bg-[#007aff]/10 font-semibold text-[#007aff]" : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
                )}
              >
                {label}
              </button>
            </span>
          ))}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2 md:hidden">
        <span className="text-[12px] font-medium text-slate-500">Section</span>
        <div className="w-[210px]">
          <ERPSelect value={active.id} options={sections.map((s) => ({ value: s.id, label: s.label }))} onChange={setSection} className="h-8 border-slate-300 bg-white text-[12px]" />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="hidden w-[224px] shrink-0 flex-col border-r border-slate-200 bg-[#f4f6f9] md:flex">
          <nav className="flex-1 space-y-0.5 overflow-y-auto p-2.5">
            {sections.map((s) => {
              const Icon = s.icon;
              const isOn = s.id === active.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[12.5px] transition-colors",
                    isOn ? "border border-slate-200 bg-white font-semibold text-[#007aff] shadow-2xs" : "font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900",
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", isOn ? "text-[#007aff]" : "text-slate-400")} />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 overflow-y-auto p-2.5 pb-20 sm:p-3.5 sm:pb-4">
          {failure && <div className="mb-3"><FormAlert message={failure} /></div>}
          {active.node}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
        <Link href={`/dashboard/customers/${project.customerId}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium text-slate-700">
          <User className="h-3.5 w-3.5" /><span>Customer</span>
        </Link>
        {canUpdate && (
          <div className="flex-1">
            <ERPSelect value={project.status} options={STATUS_OPTIONS} className="h-9 border-slate-300 bg-white text-[12px]" onChange={(status) => void run(() => api(endpoint, { method: "PATCH", json: { status } }))} />
          </div>
        )}
        {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)} className="h-9">Edit</ERPButton>}
      </div>

      {editing && <RecordFormDialog title="Edit Project" endpoint="/api/projects" fields={PROJECT_FIELDS} record={project} onClose={() => setEditing(false)} onSaved={reload} />}
      <ConfirmDialog
        open={confirmArchive} onOpenChange={setConfirmArchive} title="Archive this project?"
        description="It will be hidden from active lists." confirmLabel="Archive" variant="danger" loading={archiving}
        onConfirm={async () => {
          setArchiving(true);
          await run(async () => { await api(endpoint, { method: "DELETE" }); router.push("/dashboard/projects"); });
          setArchiving(false); setConfirmArchive(false);
        }}
      />
    </div>
  );
}
