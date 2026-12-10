"use client";

import { ClipboardCheck, LocateFixed } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useSubmit } from "@/lib/use-submit";
import { useAssigneeOptions } from "../../contacts/components/use-assignees";
import type { FieldDef } from "../../contacts/types";
import type { Parent } from "../validators";
import { SURVEY_SCHEDULE_FIELDS, SURVEY_SECTIONS, type SurveyRow } from "./work-config";

const INPUT_CLS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs focus-visible:border-[#007aff] focus-visible:ring-[#007aff]/20 sm:h-9 sm:text-[13px]";
const SELECT_CLS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs hover:border-slate-400 hover:bg-white sm:h-9 sm:text-[13px]";
const TEXTAREA_CLS = "w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 shadow-2xs focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15";

type DrawerProps = { survey?: SurveyRow | null; parent?: Parent; defaultAddress?: string; onClose: () => void; onSaved: () => void };

/** 95dvh bottom drawer for quick scheduling or full rooftop survey editing. */
export function SurveyDrawer({ survey, parent, defaultAddress, onClose, onSaved }: DrawerProps) {
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [gps, setGps] = useState<{ lat: string; lng: string }>({
    lat: survey?.latitude != null ? String(survey.latitude) : "",
    lng: survey?.longitude != null ? String(survey.longitude) : "",
  });
  const [gpsLoading, setGpsLoading] = useState(false);
  const assignees = useAssigneeOptions();

  const sections = survey
    ? SURVEY_SECTIONS.map((s, i) => (i === 0 ? { ...s, fields: [...s.fields.slice(0, 2), { name: "assignedTo", label: "Assigned Engineer", options: assignees }, ...s.fields.slice(2)] } : s))
    : [{ title: "Schedule Site Survey", description: "Pick visit date and assign a field engineer.", hasGps: false, fields: [...SURVEY_SCHEDULE_FIELDS, { name: "assignedTo", label: "Assigned Engineer", options: assignees }] }];

  const [picked, setPicked] = useState<Record<string, string>>(() => {
    if (!survey) return {};
    const raw = survey as unknown as Record<string, unknown>;
    return Object.fromEntries(sections.flatMap((s) => s.fields).filter((f) => (f.options || f.masterCategory) && raw[f.name] != null).map((f) => [f.name, String(raw[f.name])]));
  });

  const selects = sections.flatMap((s) => s.fields).filter((f) => f.options || f.masterCategory);
  const { submit, pending, error } = useSubmit(async (values) => {
    const chosen = Object.fromEntries(selects.map((f) => [f.name, picked[f.name]]).filter(([, v]) => v !== undefined && v !== ""));
    const typed = survey ? values : Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
    await api(survey ? `/api/work/surveys/${survey.id}` : "/api/work/surveys", {
      method: survey ? "PATCH" : "POST",
      json: { ...(survey ? {} : parent), ...typed, ...chosen },
    });
    setDirty(false);
    onSaved();
  });

  const captureGps = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setGps({ lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }); setDirty(true); setGpsLoading(false); },
      () => setGpsLoading(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const requestClose = () => (dirty ? setConfirmDiscard(true) : onClose());

  function renderField(f: FieldDef) {
    if (f.masterCategory) return <MasterSelect category={f.masterCategory} value={picked[f.name] ?? ""} className={SELECT_CLS} onChange={(v) => { setDirty(true); setPicked((p) => ({ ...p, [f.name]: v })); }} />;
    if (f.options) return <ERPSelect value={picked[f.name] ?? ""} options={f.options} className={SELECT_CLS} onChange={(v) => { setDirty(true); setPicked((p) => ({ ...p, [f.name]: v })); }} />;
    const raw = survey ? (survey as unknown as Record<string, unknown>)[f.name] : undefined;
    const def = f.type === "date" && raw ? String(raw).slice(0, 10) : raw != null ? String(raw) : (!survey && f.name === "siteAddress" && defaultAddress ? defaultAddress : "");
    if (f.type === "textarea") return <textarea id={f.name} name={f.name} rows={3} defaultValue={def} className={TEXTAREA_CLS} />;
    if (f.name === "latitude" || f.name === "longitude") {
      return <Input id={f.name} name={f.name} type="number" step="any" value={f.name === "latitude" ? gps.lat : gps.lng} onChange={(e) => { setDirty(true); setGps((g) => ({ ...g, [f.name === "latitude" ? "lat" : "lng"]: e.target.value })); }} className={INPUT_CLS} />;
    }
    return <Input id={f.name} name={f.name} type={f.type ?? "text"} step={f.type === "number" ? "any" : undefined} defaultValue={def} className={INPUT_CLS} />;
  }

  return (
    <>
      <Sheet open onOpenChange={(open) => !open && requestClose()}>
        <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
          <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
            <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-[#007aff]"><ClipboardCheck className="h-4 w-4" /></span>
              <span>{survey ? "Edit Site Survey" : "Schedule Site Survey"}</span>
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={submit} onChange={() => setDirty(true)} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4 sm:space-y-6 sm:px-8 sm:py-5">
              <FormAlert message={error} />
              {sections.map((sec) => (
                <section key={sec.title} className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 sm:p-5">
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                    <div>
                      <h2 className="text-[14px] font-semibold text-slate-900">{sec.title}</h2>
                      <p className="text-[12px] text-slate-500">{sec.description}</p>
                    </div>
                    {sec.hasGps && (
                      <ERPButton size="sm" variant="secondary" icon={LocateFixed} loading={gpsLoading} onClick={captureGps}>
                        Capture GPS
                      </ERPButton>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {sec.fields.map((f) => (
                      <div key={f.name} className={f.type === "textarea" ? "space-y-1.5 sm:col-span-2 lg:col-span-3 xl:col-span-4" : "space-y-1.5"}>
                        <Label htmlFor={f.name} className="text-[12px] font-semibold text-slate-700">{f.label}</Label>
                        {renderField(f)}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-3 sm:px-8">
              <ERPButton variant="outline" disabled={pending} onClick={requestClose} className="flex-1 sm:flex-none">Cancel</ERPButton>
              <ERPButton type="submit" loading={pending} className="flex-1 sm:flex-none">{survey ? "Save Survey" : "Schedule Survey"}</ERPButton>
            </div>
          </form>
        </SheetContent>
      </Sheet>
      <ConfirmDialog open={confirmDiscard} onOpenChange={setConfirmDiscard} title="Unsaved changes" description="Discard your edits to this site survey?" confirmLabel="Discard" variant="danger" onConfirm={() => { setConfirmDiscard(false); setDirty(false); onClose(); }} />
    </>
  );
}
