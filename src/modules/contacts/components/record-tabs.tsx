"use client";

import { FileText, FolderOpen, Layers, LayoutList, MapPin } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilesTab } from "../../files/components/files-tab";
import { ProposalsTab } from "../../proposals/components/proposals-tab";
import { WORK_CONFIG } from "../../work/components/work-config";
import { WorkTab } from "../../work/components/work-tab";
import { WORK_KINDS, type WorkKind } from "../../work/constants";
import type { Parent } from "../../work/validators";

const BAR =
  "scrollbar-none flex h-auto w-full justify-start gap-0.5 overflow-x-auto rounded-none border-b border-slate-200 bg-white p-0 sm:gap-1";
const TAB =
  "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border-b-2 border-transparent px-3 py-2 text-[12px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 aria-selected:border-[#007aff] aria-selected:bg-blue-50/50 aria-selected:font-semibold aria-selected:text-[#007aff] aria-selected:shadow-none sm:px-3.5 sm:py-2.5 sm:text-[13px]";

const WORK_ICON: Record<WorkKind, typeof MapPin> = {
  surveys: MapPin,
};

export type TabAccess = Record<WorkKind | "proposals", { read: boolean; create: boolean; update: boolean }>;

type ExtraTab = { value: string; label: string; node: React.ReactNode };

type Props = {
  parent: Parent;
  access: TabAccess;
  canUpdate: boolean;
  overview: React.ReactNode;
  onChanged: () => void;
  /** Tabs shown right after Overview (e.g. customer projects). */
  leadingTabs?: ExtraTab[];
  /** Extra tabs a module adds (e.g. project invoices), shown before Documents. */
  extraTabs?: ExtraTab[];
  listClassName?: string;
  contentClassName?: string;
  defaultAddress?: string;
};

export function RecordTabs({ parent, access, canUpdate, overview, onChanged, leadingTabs = [], extraTabs = [], listClassName, contentClassName, defaultAddress }: Props) {
  const kinds = WORK_KINDS.filter((k) => access[k].read);
  const validTabs = ["overview", ...leadingTabs.map((x) => x.value), ...kinds, ...(access.proposals.read ? ["proposals"] : []), ...extraTabs.map((x) => x.value), "documents"];
  const requestedTab = useSearchParams().get("tab");
  const initialTab = requestedTab && validTabs.includes(requestedTab) ? requestedTab : "overview";

  return (
    <Tabs defaultValue={initialTab} className="gap-0">
      <TabsList className={listClassName ? `${BAR} ${listClassName}` : `${BAR} mb-4`}>
        <TabsTrigger className={TAB} value="overview">
          <LayoutList className="h-3.5 w-3.5" />
          <span>Overview</span>
        </TabsTrigger>
        {leadingTabs.map((x) => (
          <TabsTrigger className={TAB} key={x.value} value={x.value}>
            <Layers className="h-3.5 w-3.5" />
            <span>{x.label}</span>
          </TabsTrigger>
        ))}
        {kinds.map((k) => {
          const Icon = WORK_ICON[k];
          return (
            <TabsTrigger className={TAB} key={k} value={k}>
              <Icon className="h-3.5 w-3.5" />
              <span>{WORK_CONFIG[k].tab}</span>
            </TabsTrigger>
          );
        })}
        {access.proposals.read && (
          <TabsTrigger className={TAB} value="proposals">
            <FileText className="h-3.5 w-3.5" />
            <span>Proposals</span>
          </TabsTrigger>
        )}
        {extraTabs.map((x) => (
          <TabsTrigger className={TAB} key={x.value} value={x.value}>
            <Layers className="h-3.5 w-3.5" />
            <span>{x.label}</span>
          </TabsTrigger>
        ))}
        <TabsTrigger className={TAB} value="documents">
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Documents</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className={contentClassName ?? "mt-0"}>{overview}</TabsContent>
      {leadingTabs.map((x) => (
        <TabsContent key={x.value} value={x.value} className={contentClassName ?? "mt-0"}>
          {x.node}
        </TabsContent>
      ))}
      {kinds.map((k) => (
        <TabsContent key={k} value={k} className={contentClassName ?? "mt-0"}>
          <WorkTab kind={k} parent={parent} canCreate={access[k].create} canUpdate={access[k].update} onChanged={onChanged} defaultAddress={defaultAddress} />
        </TabsContent>
      ))}
      {access.proposals.read && (
        <TabsContent value="proposals" className={contentClassName ?? "mt-0"}>
          <ProposalsTab parent={parent} canCreate={access.proposals.create} />
        </TabsContent>
      )}
      {extraTabs.map((x) => (
        <TabsContent key={x.value} value={x.value} className={contentClassName ?? "mt-0"}>
          {x.node}
        </TabsContent>
      ))}
      <TabsContent value="documents" className={contentClassName ?? "mt-0"}>
        <FilesTab parent={parent} canUpdate={canUpdate} onChanged={onChanged} />
      </TabsContent>
    </Tabs>
  );
}
