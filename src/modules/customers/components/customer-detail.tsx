"use client";

import { Archive, ArrowLeft, Edit2, MessageCircle, MoreVertical, Phone } from "lucide-react";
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
import { useResource } from "@/lib/use-resource";
import { telHref, whatsappHref } from "@/modules/leads/components/lead-stats";
import { location } from "../../contacts/components/contact-columns";
import type { DetailPermissions } from "../../contacts/components/record-detail";
import { RecordFormDialog } from "../../contacts/components/record-form-dialog";
import { RecordTabs } from "../../contacts/components/record-tabs";
import { Timeline, type ActivityRow } from "../../contacts/components/timeline";
import type { ContactRow } from "../../contacts/types";
import { CUSTOMER_FIELDS, CUSTOMER_STATUS_OPTIONS } from "./customer-config";
import { CustomerInvoicesTab } from "./customer-invoices-tab";
import { CustomerOverview } from "./customer-overview";
import { CustomerProjectsTab } from "./customer-projects-tab";

type Props = DetailPermissions & {
  id: string;
  canReadProjects: boolean;
  canCreateProject: boolean;
  canReadInvoices: boolean;
};

/** Zoho-style Customer detail workspace with Projects, Invoices, Surveys, Proposals, and Documents. */
export function CustomerDetail({ id, canUpdate, canDelete, work, canReadProjects, canCreateProject, canReadInvoices }: Props) {
  const router = useRouter();
  const endpoint = `/api/customers/${id}`;
  const record = useResource<ContactRow>(endpoint);
  const history = useResource<ActivityRow[]>(`${endpoint}/activities`);
  const [editing, setEditing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const reload = () => { record.refresh(); history.refresh(); };
  const run = async (task: () => Promise<unknown>) => {
    setFailure(null);
    try { await task(); reload(); } catch (e) { setFailure(e instanceof Error ? e.message : "Something went wrong"); }
  };

  const customer = record.data;
  if (!customer) {
    return (
      <div className="-m-4 flex-1 bg-white p-6 lg:-m-6">
        {record.error ? <p className="text-[13px] font-medium text-destructive">{record.error}</p> : <Skeleton className="h-64 w-full rounded-xl" />}
      </div>
    );
  }

  const tel = telHref(customer.phone);
  const wa = whatsappHref(customer.phone);
  const metaBits = [
    location(customer) !== "No location" ? location(customer) : null,
    customer.assigneeName ? `Owner: ${customer.assigneeName}` : null,
  ].filter(Boolean);

  const leadingTabs = [
    ...(canReadProjects ? [{ value: "projects", label: "Projects", node: <CustomerProjectsTab customerId={id} canCreate={canCreateProject} /> }] : []),
    ...(canReadInvoices ? [{ value: "invoices", label: "Invoices", node: <CustomerInvoicesTab customerId={id} /> }] : []),
  ];

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col bg-[#f8fafc] lg:-m-6">
      <header className="flex items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link href="/dashboard/customers" aria-label="Back to customers" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="truncate text-[16px] font-bold tracking-tight text-slate-900 sm:text-[18px]">{customer.name}</h1>
              <StatusBadge status={customer.status} />
            </div>
            {metaBits.length > 0 && <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-[12px]">{metaBits.join(" • ")}</p>}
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
          {tel && (
            <a href={tel} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50">
              <Phone className="h-3.5 w-3.5 text-slate-500" /><span>Call</span>
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-[12px] font-medium text-emerald-700 hover:bg-emerald-100">
              <MessageCircle className="h-3.5 w-3.5" /><span>WhatsApp</span>
            </a>
          )}
          {canUpdate && (
            <div className="w-[130px]">
              <ERPSelect value={customer.status} options={CUSTOMER_STATUS_OPTIONS} className="h-8 border-slate-300 bg-white text-[12px]" onChange={(status) => void run(() => api(endpoint, { method: "PATCH", json: { status } }))} />
            </div>
          )}
          {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>Edit</ERPButton>}
          {canDelete && <ERPButton size="sm" variant="danger" icon={Archive} onClick={() => setConfirmArchive(true)}>Archive</ERPButton>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-20 sm:pb-0">
        {failure && <div className="px-4 pt-3 sm:px-6"><FormAlert message={failure} /></div>}
        <RecordTabs
          parent={{ entityType: "customer", entityId: id }}
          access={work}
          leadingTabs={leadingTabs}
          canUpdate={canUpdate}
          onChanged={history.refresh}
          listClassName="sticky top-0 z-10 px-3 sm:px-6"
          contentClassName="mt-0 p-3.5 sm:p-6"
          defaultAddress={[customer.address, customer.city, customer.state].filter(Boolean).join(", ")}
          overview={
            <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
              <CustomerOverview customer={customer} />
              <Timeline endpoint={`${endpoint}/activities`} items={history.data ?? []} canAdd={canUpdate} onAdded={history.refresh} />
            </div>
          }
        />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
        {tel && (
          <a href={tel} aria-label={`Call ${customer.name}`} className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
            <Phone className="h-4 w-4" />
          </a>
        )}
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${customer.name}`} className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
            <MessageCircle className="h-4 w-4" />
          </a>
        )}
        {canUpdate && (
          <div className="flex-1">
            <ERPSelect value={customer.status} options={CUSTOMER_STATUS_OPTIONS} className="h-9 border-slate-300 bg-white text-[12px]" onChange={(status) => void run(() => api(endpoint, { method: "PATCH", json: { status } }))} />
          </div>
        )}
        {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)} className="h-9">Edit</ERPButton>}
      </div>

      {editing && (
        <RecordFormDialog title="Edit Customer" endpoint="/api/customers" fields={CUSTOMER_FIELDS} record={customer} onClose={() => setEditing(false)} onSaved={reload} />
      )}
      <ConfirmDialog
        open={confirmArchive} onOpenChange={setConfirmArchive} title="Archive this customer?"
        description="It will be hidden from active lists." confirmLabel="Archive" variant="danger" loading={archiving}
        onConfirm={async () => {
          setArchiving(true);
          await run(async () => { await api(endpoint, { method: "DELETE" }); router.push("/dashboard/customers"); });
          setArchiving(false); setConfirmArchive(false);
        }}
      />
    </div>
  );
}
