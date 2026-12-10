import { formatCurrency, formatDate } from "@/lib/utils";
import type { FieldDef } from "../../contacts/types";
import { LEAD_SECTIONS, type LeadRow } from "./lead-config";
import { telHref } from "./lead-stats";

function formatValue(raw: Record<string, unknown>, f: FieldDef): React.ReactNode {
  const val = raw[f.name];
  if (val === null || val === undefined || val === "") return <span className="text-slate-400">--</span>;

  if (f.name === "phone") {
    const href = telHref(String(val));
    return href ? (
      <a href={href} className="font-medium text-[#007aff] hover:underline">
        {String(val)}
      </a>
    ) : (
      String(val)
    );
  }
  if (f.name === "email") {
    return (
      <a href={`mailto:${String(val)}`} className="font-medium text-[#007aff] hover:underline">
        {String(val)}
      </a>
    );
  }
  if ((f.name === "monthlyBill" || f.name === "estimatedValue") && typeof val === "number") {
    return val > 0 ? formatCurrency(val) : <span className="text-slate-400">--</span>;
  }
  if (f.name === "nextFollowUpAt") return formatDate(String(val));
  if (f.options) return f.options.find((o) => o.value === String(val))?.label ?? String(val);
  return String(val);
}

/** Sectioned overview cards matching the 3-part Solar Lead layout. */
export function LeadOverview({ lead }: { lead: LeadRow }) {
  const raw = lead as unknown as Record<string, unknown>;

  return (
    <div className="space-y-4">
      {LEAD_SECTIONS.map((sec) => {
        const extra = sec.includeAssignee
          ? [
              { label: "Assigned To", value: lead.assigneeName ?? "Unassigned" },
              { label: "Created", value: formatDate(lead.createdAt) },
            ]
          : [];

        return (
          <section key={sec.title} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-3.5 border-b border-slate-100 pb-2">
              <h2 className="text-[13px] font-semibold text-slate-900">{sec.title}</h2>
              <p className="text-[11px] text-slate-500">{sec.description}</p>
            </div>
            <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {sec.fields.map((f) => (
                <div key={f.name} className={f.type === "textarea" ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{f.label}</dt>
                  <dd className="mt-0.5 whitespace-pre-wrap break-words text-[13px] font-medium text-slate-800">
                    {formatValue(raw, f)}
                  </dd>
                </div>
              ))}
              {extra.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{item.label}</dt>
                  <dd className="mt-0.5 text-[13px] font-medium text-slate-800">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
