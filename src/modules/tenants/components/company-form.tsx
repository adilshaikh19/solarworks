"use client";

import { Building2, ImageUp, Landmark, Save } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { PageLoader } from "@/components/common/page-loader";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import { cn } from "@/lib/utils";
import type { Company } from "../company";
import { BrandingUploads, type BrandingFlags } from "./branding-uploads";

type SectionId = "company" | "branding" | "billing";
type FieldDef = { name: keyof Company; label: string; kind?: "textarea" | "wide" };

const NAV: { id: SectionId; label: string; icon: typeof Building2 }[] = [
  { id: "company", label: "Company Profile", icon: Building2 },
  { id: "branding", label: "Branding & Seals", icon: ImageUp },
  { id: "billing", label: "Bank & Invoices", icon: Landmark },
];

const COMPANY_FIELDS: FieldDef[] = [
  { name: "name", label: "Company Name" },
  { name: "phone", label: "Phone" },
  { name: "email", label: "Email" },
  { name: "website", label: "Website" },
  { name: "gstin", label: "GSTIN" },
  { name: "pan", label: "PAN" },
  { name: "address", label: "Registered Address", kind: "textarea" },
];

const BANK_FIELDS: FieldDef[] = [
  { name: "bankName", label: "Bank Name" },
  { name: "accountHolder", label: "Account Holder" },
  { name: "accountNumber", label: "Account Number" },
  { name: "ifsc", label: "IFSC Code" },
  { name: "branch", label: "Branch", kind: "wide" },
  { name: "invoiceTerms", label: "Invoice Terms & Conditions (one per line)", kind: "textarea" },
];

function FieldGrid({ fields, data }: { fields: FieldDef[]; data: Company }) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={cn("space-y-1.5", (f.kind === "textarea" || f.kind === "wide") && "sm:col-span-2")}>
          <Label htmlFor={f.name} className="text-[12px] font-semibold text-slate-700">{f.label}</Label>
          {f.kind === "textarea" ? (
            <textarea
              id={f.name}
              name={f.name}
              rows={f.name === "invoiceTerms" ? 4 : 2}
              defaultValue={data[f.name]}
              className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15"
            />
          ) : (
            <Input id={f.name} name={f.name} defaultValue={data[f.name]} className="h-9 border-slate-300 bg-white text-[13px]" />
          )}
        </div>
      ))}
    </div>
  );
}

/** Zoho / Masters-style Settings workspace with left section navigation. */
export function CompanyForm() {
  const company = useResource<Company & { branding: BrandingFlags }>("/api/company");
  const [section, setSection] = useState<SectionId>("company");
  const [saved, setSaved] = useState(false);

  const { submit, pending, error } = useSubmit(async (values) => {
    await api("/api/company", { method: "PUT", json: values });
    setSaved(true);
    company.refresh();
  });

  const data = company.data;
  if (!data) return <PageLoader error={company.error} />;

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f8fafc] lg:-m-6">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2 md:hidden">
        <span className="text-[12px] font-medium text-slate-500">Settings</span>
        <div className="w-[210px]">
          <ERPSelect value={section} options={NAV.map((n) => ({ value: n.id, label: n.label }))} onChange={(v) => setSection(v as SectionId)} className="h-8 border-slate-300 bg-white text-[12px]" />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="hidden w-[224px] shrink-0 flex-col border-r border-slate-200 bg-[#f4f6f9] md:flex">
          <nav className="flex-1 space-y-0.5 overflow-y-auto p-2.5">
            {NAV.map((n) => {
              const Icon = n.icon;
              const on = section === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSection(n.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[12.5px] transition-colors",
                    on ? "border border-slate-200 bg-white font-semibold text-[#007aff] shadow-2xs" : "font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900",
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", on ? "text-[#007aff]" : "text-slate-400")} />
                  <span className="truncate">{n.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <form key={JSON.stringify({ ...data, branding: 0 })} onSubmit={submit} onChange={() => setSaved(false)} className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-5">
            <FormAlert message={error} />

            <section className={cn("rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5", section !== "company" && "hidden")}>
              <h2 className="mb-3.5 border-b border-slate-100 pb-2 text-[14px] font-semibold text-slate-900">Company Profile</h2>
              <FieldGrid fields={COMPANY_FIELDS} data={data} />
            </section>

            <div className={cn("rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5", section !== "branding" && "hidden")}>
              <BrandingUploads flags={data.branding} onChanged={company.refresh} />
            </div>

            <section className={cn("rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5", section !== "billing" && "hidden")}>
              <h2 className="mb-3.5 border-b border-slate-100 pb-2 text-[14px] font-semibold text-slate-900">Bank &amp; Invoice Details</h2>
              <FieldGrid fields={BANK_FIELDS} data={data} />
            </section>
          </div>

          {(section === "company" || section === "billing") && (
            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:px-5">
              <span className="text-[12px] font-medium text-emerald-600">{saved ? "Changes saved ✓" : ""}</span>
              <ERPButton type="submit" icon={Save} loading={pending}>Save Settings</ERPButton>
            </footer>
          )}
        </form>
      </div>
    </div>
  );
}
