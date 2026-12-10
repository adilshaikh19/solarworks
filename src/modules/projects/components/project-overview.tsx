import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { FieldDef } from "../../contacts/types";
import { PROJECT_SECTIONS, type ProjectRow } from "./project-config";

function renderVal(project: ProjectRow, raw: Record<string, unknown>, f: FieldDef): React.ReactNode {
  if (f.name === "customerName") {
    return (
      <Link href={`/dashboard/customers/${project.customerId}`} className="font-semibold text-[#007aff] hover:underline">
        {project.customerName ?? "View Customer"}
      </Link>
    );
  }
  const val = raw[f.name];
  if (val === null || val === undefined || val === "") return <span className="text-slate-400">--</span>;
  if (f.name === "contractValue" && typeof val === "number") return formatCurrency(val);
  if ((f.name === "startDate" || f.name === "endDate") && val) return formatDate(String(val));
  if (f.name === "panelWattage") return `${val} Wp`;
  if (f.name === "inverterCapacity" || f.name === "sanctionedLoad") return `${val} kW`;
  if (f.options) return f.options.find((o) => o.value === String(val))?.label ?? String(val);
  return String(val);
}

/** Sectioned Project Overview cards (Commercial, Technical, DISCOM). */
export function ProjectOverview({ project }: { project: ProjectRow }) {
  const raw = project as unknown as Record<string, unknown>;

  return (
    <div className="space-y-4">
      {PROJECT_SECTIONS.map((sec, idx) => (
        <section key={sec.title} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-3.5 border-b border-slate-100 pb-2">
            <h2 className="text-[13px] font-semibold text-slate-900">{sec.title}</h2>
            <p className="text-[11px] text-slate-500">{sec.description}</p>
          </div>
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            {sec.fields.map((f) => (
              <div key={f.name} className="min-w-0">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{f.label}</dt>
                <dd className="mt-0.5 break-words text-[13px] font-medium text-slate-800">{renderVal(project, raw, f)}</dd>
              </div>
            ))}
            {idx === 0 && (
              <>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Project Manager</dt>
                  <dd className="mt-0.5 text-[13px] font-medium text-slate-800">{project.assigneeName ?? "Unassigned"}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Created</dt>
                  <dd className="mt-0.5 text-[13px] font-medium text-slate-800">{formatDate(project.createdAt)}</dd>
                </div>
              </>
            )}
          </dl>
        </section>
      ))}
    </div>
  );
}
