"use client";

import { Archive, ArrowLeft, CheckCircle, Edit2, MessageCircle, MoreVertical, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import { useResource } from "@/lib/use-resource";
import { location } from "../../contacts/components/contact-columns";
import type { DetailPermissions } from "../../contacts/components/record-detail";
import { ActivityLogPanel } from "../../contacts/components/activity-log-panel";
import { CommunicationPanel } from "../../contacts/components/communication-panel";
import { RecordTabs } from "../../contacts/components/record-tabs";
import type { ActivityRow } from "../../contacts/components/timeline";
import { STAGE_OPTIONS, type LeadRow } from "./lead-config";
import { LeadMobileBar } from "./lead-detail-bar";
import { LeadDrawer } from "./lead-new-views";
import { LeadOverview } from "./lead-overview";
import { telHref, whatsappHref } from "./lead-stats";
import { PriorityBadge } from "./priority-badge";

type Props = DetailPermissions & { id: string; canConvert: boolean };

function DetailSkeleton({ error }: { error?: string | null }) {
  return (
    <div className="-m-4 flex-1 bg-white p-6 lg:-m-6">
      {error ? (
        <p className="text-[13px] font-medium text-destructive">{error}</p>
      ) : (
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-full" />
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
}

/** Zoho-style Lead detail workspace: clean mobile header + bottom bar, full desktop actions, crisp tabs. */
export function LeadDetail({ id, canConvert, canUpdate, canDelete, work }: Props) {
  const router = useRouter();
  const endpoint = `/api/leads/${id}`;
  const record = useResource<LeadRow>(endpoint);
  const history = useResource<ActivityRow[]>(`${endpoint}/activities`);
  const [editing, setEditing] = useState(false);
  const [confirmConvert, setConfirmConvert] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const reload = () => { record.refresh(); history.refresh(); };
  const run = async (task: () => Promise<unknown>) => {
    setFailure(null);
    try { await task(); reload(); } catch (e) { setFailure(e instanceof Error ? e.message : "Something went wrong"); }
  };

  const lead = record.data;
  if (!lead) return <DetailSkeleton error={record.error} />;

  const tel = telHref(lead.phone);
  const wa = whatsappHref(lead.phone);
  const metaBits = [
    lead.systemSize,
    lead.estimatedValue > 0 ? formatCurrency(lead.estimatedValue) : null,
    location(lead) !== "No location" ? location(lead) : null,
    lead.assigneeName ? `Owner: ${lead.assigneeName}` : null,
  ].filter(Boolean);

  const comm = <CommunicationPanel endpoint={`${endpoint}/activities`} items={history.data ?? []} canAdd={canUpdate} onAdded={history.refresh} />;

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col bg-[#f8fafc] lg:-m-6">
      <header className="flex items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/dashboard/leads"
            aria-label="Back to leads"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="truncate text-[16px] font-bold tracking-tight text-slate-900 sm:text-[18px]">{lead.name}</h1>
              <StatusBadge status={lead.status} />
              <PriorityBadge priority={lead.priority} />
            </div>
            {metaBits.length > 0 && (
              <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-[12px]">{metaBits.join(" • ")}</p>
            )}
          </div>
        </div>

        {/* Mobile compact header actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
          {canUpdate && !lead.isConverted && (
            <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)} aria-label="Edit" />
          )}
          {canDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="More" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600">
                <MoreVertical className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => setConfirmArchive(true)} className="gap-2 text-[12px] text-red-600">
                  <Archive className="h-3.5 w-3.5" />
                  <span>Archive</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Desktop header actions */}
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          {tel && (
            <a href={tel} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50">
              <Phone className="h-3.5 w-3.5 text-slate-500" />
              <span>Call</span>
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-[12px] font-medium text-emerald-700 hover:bg-emerald-100">
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          )}
          {lead.isConverted ? (
            <Link href="/dashboard/customers" className="rounded-md bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-700 hover:underline">
              Converted to customer
            </Link>
          ) : (
            <>
              {canUpdate && (
                <div className="w-[148px]">
                  <ERPSelect value={lead.status} options={STAGE_OPTIONS} className="h-8 border-slate-300 bg-white text-[12px]" onChange={(status) => void run(() => api(endpoint, { method: "PATCH", json: { status } }))} />
                </div>
              )}
              {canConvert && <ERPButton size="sm" icon={CheckCircle} onClick={() => setConfirmConvert(true)}>Convert</ERPButton>}
            </>
          )}
          {canUpdate && !lead.isConverted && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>Edit</ERPButton>}
          {canDelete && <ERPButton size="sm" variant="danger" icon={Archive} onClick={() => setConfirmArchive(true)}>Archive</ERPButton>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-20 sm:pb-0">
        {failure && <div className="px-4 pt-3 sm:px-6"><FormAlert message={failure} /></div>}
        <RecordTabs
          parent={{ entityType: "lead", entityId: id }}
          access={work}
          canUpdate={canUpdate}
          onChanged={history.refresh}
          listClassName="sticky top-0 z-10 px-3 sm:px-6"
          contentClassName="mt-0 p-3.5 sm:p-6"
          defaultAddress={[lead.address, lead.city, lead.state].filter(Boolean).join(", ")}
          extraTabs={[
            { value: "communication", label: "Communication", node: comm },
            { value: "activity", label: "Activity Log", node: <ActivityLogPanel items={history.data ?? []} /> },
          ]}
          overview={
            <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
              <LeadOverview lead={lead} />
              {comm}
            </div>
          }
        />
      </div>

      <LeadMobileBar lead={lead} canUpdate={canUpdate} canConvert={canConvert} onMoveStage={(status) => run(() => api(endpoint, { method: "PATCH", json: { status } }))} onConvert={() => setConfirmConvert(true)} />
      {editing && <LeadDrawer lead={lead} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); }} />}

      <ConfirmDialog
        open={confirmConvert} onOpenChange={setConfirmConvert} title="Convert lead to customer?"
        description="This creates a customer record, starts a planning-stage solar project, and moves all surveys, designs, files, and proposals over."
        confirmLabel="Convert Lead" loading={busy}
        onConfirm={async () => {
          setBusy(true);
          await run(async () => {
            const { customerId } = await api<{ customerId: string }>(`/api/leads/${id}/convert`, { method: "POST" });
            router.push(`/dashboard/customers/${customerId}`);
          });
          setBusy(false); setConfirmConvert(false);
        }}
      />
      <ConfirmDialog
        open={confirmArchive} onOpenChange={setConfirmArchive} title="Archive this lead?"
        description="It will be hidden from active lists and pipelines." confirmLabel="Archive" variant="danger" loading={busy}
        onConfirm={async () => {
          setBusy(true);
          await run(async () => { await api(endpoint, { method: "DELETE" }); router.push("/dashboard/leads"); });
          setBusy(false); setConfirmArchive(false);
        }}
      />
    </div>
  );
}
