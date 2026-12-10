"use client";

import { Archive, ArrowLeft, Edit2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { PageLoader } from "@/components/common/page-loader";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import type { FieldDef, RecordBase } from "../types";
import { RecordFormDialog } from "./record-form-dialog";
import { RecordOverview } from "./record-overview";
import { RecordTabs, type TabAccess } from "./record-tabs";
import { Timeline, type ActivityRow } from "./timeline";

const ENTITY_OF: Record<string, "lead" | "customer" | "project"> = { leads: "lead", customers: "customer", projects: "project" };

export type DetailPermissions = { canUpdate: boolean; canDelete: boolean; work: TabAccess; extraTabs?: React.ComponentProps<typeof RecordTabs>["extraTabs"] };

type Props<R> = DetailPermissions & {
  slug: string;
  singular: string;
  id: string;
  fields: FieldDef[];
  /** Module-specific header buttons (stage picker, convert...). */
  actions?: (record: R, run: (task: () => Promise<unknown>) => Promise<void>) => React.ReactNode;
};

/** Detail page shared by leads and customers: header, overview and timeline. */
export function RecordDetail<R extends RecordBase>({ slug, singular, id, fields, canUpdate, canDelete, work, extraTabs, actions }: Props<R>) {
  const router = useRouter();
  const endpoint = `/api/${slug}/${id}`;
  const record = useResource<R>(endpoint);
  const history = useResource<ActivityRow[]>(`${endpoint}/activities`);
  const [editing, setEditing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const reload = () => {
    record.refresh();
    history.refresh();
  };
  const run = async (task: () => Promise<unknown>) => {
    setFailure(null);
    try {
      await task();
      reload();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Something went wrong");
    }
  };
  const archive = async () => {
    setArchiving(true);
    await run(async () => {
      await api(endpoint, { method: "DELETE" });
      router.push(`/dashboard/${slug}`);
    });
    setArchiving(false);
    setConfirmArchive(false);
  };

  const data = record.data;
  if (!data) return <PageLoader error={record.error} />;

  return (
    <div className="-m-4 min-h-screen bg-white p-3.5 sm:p-5 lg:-m-6 lg:p-6">
      <header className="flex flex-wrap items-center justify-between mb-4 gap-3 border-b border-slate-200 bg-white pb-4">
        <div className="flex items-center gap-2.5">
          <Link
            href={`/dashboard/${slug}`}
            aria-label="Back"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900">{data.name}</h1>
          <StatusBadge status={data.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions?.(data, run)}
          {canUpdate && (
            <ERPButton variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>
              Edit
            </ERPButton>
          )}
          {canDelete && (
            <ERPButton variant="danger" icon={Archive} onClick={() => setConfirmArchive(true)}>
              Archive
            </ERPButton>
          )}
        </div>
      </header>
      <FormAlert message={failure} />
      <RecordTabs
        parent={{ entityType: ENTITY_OF[slug] ?? "customer", entityId: id }}
        access={work}
        extraTabs={extraTabs}
        canUpdate={canUpdate}
        onChanged={history.refresh}
        defaultAddress={[
          (data as Record<string, unknown>).address,
          (data as Record<string, unknown>).city,
          (data as Record<string, unknown>).state,
        ].filter(Boolean).join(", ")}
        overview={
          <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <RecordOverview record={data} fields={fields} />
            <Timeline endpoint={`${endpoint}/activities`} items={history.data ?? []} canAdd={canUpdate} onAdded={history.refresh} />
          </div>
        }
      />
      <ConfirmDialog
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
        title={`Archive this ${singular.toLowerCase()}?`}
        description="It will be hidden from active lists and pipelines."
        confirmLabel="Archive"
        variant="danger"
        loading={archiving}
        onConfirm={archive}
      />
      {editing && (
        <RecordFormDialog
          title={`Edit ${singular}`}
          endpoint={`/api/${slug}`}
          fields={fields}
          record={data}
          onClose={() => setEditing(false)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
