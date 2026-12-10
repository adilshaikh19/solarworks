"use client";

import { CalendarClock, Check, FileText, Files, IndianRupee, Package, Save, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { toOptions } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import { calculate } from "../calc";
import { PROPOSAL_STATUSES } from "../constants";
import type { ProposalConfig } from "../validators";
import { BomTab } from "./bom-tab";
import { CompanyCard } from "./company-card";
import { DatasheetsTab } from "./datasheets-tab";
import { EnergyCard } from "./energy-card";
import { MilestonesCard } from "./milestones-card";
import { PricingTab } from "./pricing-tab";
import { ProposalHeader, type SaveState } from "./proposal-header";
import { QuotationTab } from "./quotation-tab";
import { SectionsTab } from "./sections-tab";
import { TimelinesTab } from "./timelines-tab";
import type { Draft, ProposalRow } from "./types";

const TABS = {
  bom: { label: "BOM", icon: Package, View: BomTab },
  pricing: { label: "Pricing", icon: IndianRupee, View: PricingTab },
  quotation: { label: "Quotation & Scope", icon: FileText, View: QuotationTab },
  terms: { label: "Milestones & Timeline", icon: CalendarClock, View: TimelinesTab },
  datasheets: { label: "Datasheets", icon: Files, View: DatasheetsTab },
  sections: { label: "Pages & Visibility", icon: SlidersHorizontal, View: SectionsTab },
};
type TabId = keyof typeof TABS;

function Workspace({ proposal, canEdit }: { proposal: ProposalRow; canEdit: boolean }) {
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get("from");
  const backHref = rawFrom?.startsWith("/dashboard/") ? rawFrom : `/dashboard/${proposal.entityType}s/${proposal.entityId}?tab=proposals`;

  const [draft, setDraft] = useState<Draft>({ config: proposal.config, validUntil: proposal.validUntil });
  const [status, setStatus] = useState(proposal.status);
  const [tab, setTab] = useState<TabId>("bom");
  const [save, setSave] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const totals = useMemo(() => calculate(draft.config), [draft.config]);
  const client = useResource<{ name: string }>(`/api/${proposal.entityType}s/${proposal.entityId}`);

  const edit = (next: Draft) => { setDraft(next); setSave("dirty"); };
  const setConfig = (patch: Partial<ProposalConfig>) => edit({ ...draft, config: { ...draft.config, ...patch } });

  async function send(body: object, done: () => void) {
    setError(null);
    try {
      await api(`/api/proposals/${proposal.id}`, { method: "PATCH", json: body });
      done();
    } catch (e) {
      setSave("dirty");
      setError(e instanceof Error ? e.message : "Could not save");
    }
  }

  const saveProposal = () => {
    setSave("saving");
    void send(draft, () => setSave("saved"));
  };
  const { View } = TABS[tab];
  const props = { proposalId: proposal.id, draft, totals, setConfig };

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col bg-[#f8fafc] lg:-m-6">
      <ProposalHeader
        proposal={proposal}
        backHref={backHref}
        clientName={client.data?.name ?? "..."}
        firmName={draft.config.company.firmName}
        capacityKW={draft.config.pricing.capacityKW}
        grandTotal={totals.grandTotal}
        status={status}
        save={save}
        canEdit={canEdit}
        onSave={saveProposal}
        onStatus={(next) => void send({ status: next }, () => setStatus(next))}
      />

      <div className="scrollbar-none sticky top-0 z-10 flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-slate-200 bg-white px-3 sm:gap-1 sm:px-6">
        {(Object.keys(TABS) as TabId[]).map((id) => {
          const Icon = TABS[id].icon;
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-3 py-2.5 text-[12px] transition-colors sm:px-3.5 sm:text-[13px]",
                active
                  ? "border-[#007aff] bg-blue-50/50 font-semibold text-[#007aff]"
                  : "border-transparent font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{TABS[id].label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 pb-20 sm:p-6 sm:pb-6">
        {error && <div className="mb-3"><FormAlert message={error} /></div>}
        <fieldset disabled={!canEdit} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-8 xl:col-span-9">
            {tab === "bom" && (
              <CompanyCard
                draft={draft}
                createdAt={proposal.createdAt}
                setConfig={setConfig}
                setValidUntil={(validUntil) => edit({ ...draft, validUntil })}
              />
            )}
            <View {...props} />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
            <EnergyCard {...props} />
            <MilestonesCard {...props} />
          </div>
        </fieldset>
      </div>

      {canEdit && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
          <div className="w-[130px]">
            <ERPSelect value={status} options={toOptions(PROPOSAL_STATUSES)} className="h-9 border-slate-300 bg-white text-[12px]" onChange={(next) => void send({ status: next }, () => setStatus(next))} />
          </div>
          <ERPButton
            size="sm"
            icon={save === "saved" ? Check : Save}
            loading={save === "saving"}
            onClick={saveProposal}
            className={cn("h-9 flex-1", save === "saved" && "bg-emerald-600 hover:bg-emerald-700")}
          >
            {save === "saving" ? "Saving..." : save === "saved" ? "Saved" : "Save Proposal"}
          </ERPButton>
        </div>
      )}
    </div>
  );
}

export function ProposalEditor({ id, canEdit }: { id: string; canEdit: boolean }) {
  const { data, error } = useResource<ProposalRow>(`/api/proposals/${id}`);
  if (!data) {
    return (
      <div className="-m-4 flex-1 bg-white p-6 lg:-m-6">
        {error ? <p className="text-[13px] font-medium text-destructive">{error}</p> : <Skeleton className="h-64 w-full rounded-xl" />}
      </div>
    );
  }
  return <Workspace key={data.id} proposal={data} canEdit={canEdit} />;
}
