import { formatDate } from "@/lib/utils";
import { telHref } from "@/modules/leads/components/lead-stats";
import type { ContactRow, FieldDef } from "../../contacts/types";
import { CUSTOMER_FIELDS } from "./customer-config";

function renderVal(raw: Record<string, unknown>, f: FieldDef): React.ReactNode {
  const val = raw[f.name];
  if (val === null || val === undefined || val === "") return <span className="text-slate-400">--</span>;
  if (f.name === "phone") {
    const href = telHref(String(val));
    return href ? <a href={href} className="font-medium text-[#007aff] hover:underline">{String(val)}</a> : String(val);
  }
  if (f.name === "email") {
    return <a href={`mailto:${String(val)}`} className="font-medium text-[#007aff] hover:underline">{String(val)}</a>;
  }
  if (f.options) return f.options.find((o) => o.value === String(val))?.label ?? String(val);
  return String(val);
}

/** Clean sectioned Customer profile card. */
export function CustomerOverview({ customer }: { customer: ContactRow }) {
  const raw = customer as unknown as Record<string, unknown>;

  return (
    <section className="h-fit rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3.5 border-b border-slate-100 pb-2">
        <h2 className="text-[13px] font-semibold text-slate-900">Customer Profile</h2>
        <p className="text-[11px] text-slate-500">Primary contact, site location, and account ownership.</p>
      </div>
      <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
        {CUSTOMER_FIELDS.map((f) => (
          <div key={f.name} className={f.type === "textarea" ? "min-w-0 sm:col-span-2" : "min-w-0"}>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{f.label}</dt>
            <dd className="mt-0.5 whitespace-pre-wrap break-words text-[13px] font-medium text-slate-800">{renderVal(raw, f)}</dd>
          </div>
        ))}
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Account Owner</dt>
          <dd className="mt-0.5 text-[13px] font-medium text-slate-800">{customer.assigneeName ?? "Unassigned"}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Customer Since</dt>
          <dd className="mt-0.5 text-[13px] font-medium text-slate-800">{formatDate(customer.createdAt)}</dd>
        </div>
      </dl>
    </section>
  );
}
