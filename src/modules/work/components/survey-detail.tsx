"use client";

import { ArrowLeft, Camera, ClipboardList, Edit2, LocateFixed, MapPin } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api-client";
import { toOptions } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { formatDate } from "@/lib/utils";
import { FilesTab } from "../../files/components/files-tab";
import { SURVEY_STATUSES } from "../constants";
import { SurveyDrawer } from "./survey-form";
import { SurveyOverview } from "./survey-overview";
import type { SurveyRow } from "./work-config";

const TAB_BAR = "scrollbar-none sticky top-0 z-10 flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-slate-200 bg-white px-3 p-0 sm:px-6";
const TAB_BTN = "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border-b-2 border-transparent px-3.5 py-2.5 text-[12px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 aria-selected:border-[#007aff] aria-selected:bg-blue-50/50 aria-selected:font-semibold aria-selected:text-[#007aff] aria-selected:shadow-none sm:text-[13px]";

/** Dedicated Site Survey Detail page for rooftop engineers and sales handoff. */
export function SurveyDetail({ id, canUpdate }: { id: string; canUpdate: boolean }) {
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get("from");
  const backHref = rawFrom?.startsWith("/dashboard/") ? rawFrom : "/dashboard/surveys";
  const endpoint = `/api/work/surveys/${id}`;
  const { data: survey, error, refresh } = useResource<SurveyRow>(endpoint);
  const [editing, setEditing] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function patch(json: Record<string, unknown>) {
    setFailure(null);
    try {
      await api(endpoint, { method: "PATCH", json });
      refresh();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Could not update survey");
    }
  }

  function captureGpsNow() {
    if (!navigator.geolocation || gpsBusy) return;
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void patch({ latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) }).finally(() => setGpsBusy(false));
      },
      () => { setFailure("Could not read GPS location. Allow location access or enter manually."); setGpsBusy(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  if (!survey) {
    return (
      <div className="-m-4 flex-1 bg-white p-6 lg:-m-6">
        {error ? <p className="text-[13px] font-medium text-destructive">{error}</p> : <Skeleton className="h-64 w-full rounded-xl" />}
      </div>
    );
  }

  const parentHref = `/dashboard/${survey.entityType}s/${survey.entityId}`;
  const mapHref = survey.latitude != null && survey.longitude != null
    ? `https://maps.google.com/?q=${survey.latitude},${survey.longitude}`
    : survey.siteAddress ? `https://maps.google.com/?q=${encodeURIComponent(survey.siteAddress)}` : null;

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col bg-[#f8fafc] lg:-m-6">
      <header className="flex items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link href={backHref} aria-label="Back" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Link href={parentHref} className="truncate text-[16px] font-bold tracking-tight text-slate-900 hover:text-[#007aff] sm:text-[18px]">
                {survey.parentName ?? "Site Survey"}
              </Link>
              <StatusBadge status={survey.status} />
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-[12px]">
              {[survey.scheduledDate ? `Visit: ${formatDate(survey.scheduledDate)}` : null, survey.recommendedKw ? `${survey.recommendedKw} kW` : null, survey.assigneeName ? `Engineer: ${survey.assigneeName}` : null].filter(Boolean).join(" • ") || "Field Site Survey"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {mapHref && (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="hidden h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#007aff]" />
              <span>Maps</span>
            </a>
          )}
          {canUpdate && (
            <div className="hidden w-[140px] sm:block">
              <ERPSelect value={survey.status} options={toOptions(SURVEY_STATUSES)} className="h-8 border-slate-300 bg-white text-[12px]" onChange={(status) => void patch({ status })} />
            </div>
          )}
          {canUpdate && <ERPButton size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>Edit</ERPButton>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-20 sm:pb-0">
        {failure && <div className="px-4 pt-3 sm:px-6"><FormAlert message={failure} /></div>}
        <Tabs defaultValue="audit" className="gap-0">
          <TabsList className={TAB_BAR}>
            <TabsTrigger value="audit" className={TAB_BTN}><ClipboardList className="h-3.5 w-3.5" /><span>Technical Audit</span></TabsTrigger>
            <TabsTrigger value="photos" className={TAB_BTN}><Camera className="h-3.5 w-3.5" /><span>Site Photos</span></TabsTrigger>
          </TabsList>
          <TabsContent value="audit" className="mt-0 p-3.5 sm:p-6"><SurveyOverview survey={survey} /></TabsContent>
          <TabsContent value="photos" className="mt-0 p-3.5 sm:p-6"><FilesTab parent={{ entityType: "survey", entityId: id }} canUpdate={canUpdate} onChanged={refresh} /></TabsContent>
        </Tabs>
      </div>

      {canUpdate && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
          <ERPButton size="sm" variant="secondary" icon={LocateFixed} loading={gpsBusy} onClick={captureGpsNow} className="h-9 flex-1">GPS</ERPButton>
          {mapHref && (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-3 text-[12px] font-medium text-slate-700">
              <MapPin className="h-3.5 w-3.5 text-[#007aff]" /><span>Maps</span>
            </a>
          )}
          <div className="w-[130px]">
            <ERPSelect value={survey.status} options={toOptions(SURVEY_STATUSES)} className="h-9 border-slate-300 bg-white text-[12px]" onChange={(status) => void patch({ status })} />
          </div>
        </div>
      )}

      {editing && <SurveyDrawer survey={survey} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); refresh(); }} />}
    </div>
  );
}
