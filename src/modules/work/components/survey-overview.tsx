import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { formatDate } from "@/lib/utils";
import type { FieldDef } from "../../contacts/types";
import { SURVEY_SECTIONS, type SurveyRow } from "./work-config";

function mapsHref(s: SurveyRow): string | null {
  if (s.latitude != null && s.longitude != null) return `https://maps.google.com/?q=${s.latitude},${s.longitude}`;
  if (s.siteAddress) return `https://maps.google.com/?q=${encodeURIComponent(s.siteAddress)}`;
  return null;
}

function formatSurveyVal(raw: Record<string, unknown>, f: FieldDef): React.ReactNode {
  const val = raw[f.name];
  if (val === null || val === undefined || val === "") return <span className="text-slate-400">--</span>;
  if (f.name === "feasibilityStatus") return <StatusBadge status={String(val)} />;
  if (f.name === "scheduledDate") return formatDate(String(val));
  if (f.name === "recommendedKw") return `${val} kW`;
  if (f.name === "shadowFreeArea") return `${val} sq.ft.`;
  if (f.name === "cableRunMeters") return `${val} m`;
  if (f.options) return f.options.find((o) => o.value === String(val))?.label ?? String(val);
  return String(val);
}

/** Sectioned technical audit overview for `/dashboard/surveys/[id]`. */
export function SurveyOverview({ survey }: { survey: SurveyRow }) {
  const raw = survey as unknown as Record<string, unknown>;
  const mapUrl = mapsHref(survey);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {SURVEY_SECTIONS.map((sec) => (
        <section key={sec.title} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-3.5 flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <h2 className="text-[13px] font-semibold text-slate-900">{sec.title}</h2>
              <p className="text-[11px] text-slate-500">{sec.description}</p>
            </div>
            {sec.hasGps && mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-medium text-[#007aff] hover:bg-blue-100"
              >
                <span>Open Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            {sec.fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{f.label}</dt>
                <dd className="mt-0.5 whitespace-pre-wrap break-words text-[13px] font-medium text-slate-800">
                  {formatSurveyVal(raw, f)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
