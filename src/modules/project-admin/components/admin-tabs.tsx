"use client";

import { useState } from "react";
import { PageLoader } from "@/components/common/page-loader";
import { useResource } from "@/lib/use-resource";
import { formatCurrency } from "@/lib/utils";
import type { AdminSource } from "../service";
import { LOAN_STATUSES, CHECKLIST, SUBSIDY_STATUSES, type ProjectAdmin } from "../validators";
import { SectionForm, type Field } from "./section-form";

const INSURANCE: Field[] = [
  { name: "policyNumber", label: "Policy Number" }, { name: "companyName", label: "Insurance Company" }, { name: "bankName", label: "Bank (if financed)", masterCategory: "bank" },
  { name: "sumInsured", label: "Sum Insured (₹)", type: "number" }, { name: "startDate", label: "Start Date", type: "date" }, { name: "expiryDate", label: "Expiry Date", type: "date" },
];
const LOAN: Field[] = [
  { name: "financier", label: "Financier / Bank", masterCategory: "bank", wide: true }, { name: "amount", label: "Loan Amount (₹)", type: "number" }, { name: "interestRate", label: "Interest Rate (% p.a.)", type: "number" },
  { name: "tenureMonths", label: "Tenure (months)", type: "number" }, { name: "status", label: "Status", type: "select", options: LOAN_STATUSES },
];
const SUBSIDY: Field[] = [
  { name: "scheme", label: "Scheme (e.g. PM Surya Ghar)" }, { name: "applicationId", label: "Portal Application ID" }, { name: "status", label: "Status", type: "select", options: SUBSIDY_STATUSES },
  { name: "expectedAmount", label: "Expected Subsidy (₹)", type: "number" }, { name: "receivedAmount", label: "Received (₹)", type: "number" }, { name: "receivedDate", label: "Received On", type: "date" },
];

const monthly = (amount: number, annualPct: number, months: number) => {
  if (!amount || !months) return 0;
  const r = annualPct / 1200;
  return Math.round(r === 0 ? amount / months : (amount * r * (1 + r) ** months) / ((1 + r) ** months - 1));
};

type Kind = "insurance" | "loan" | "subsidy";
/** Insurance, loan and MNRE/subsidy tabs with Proposal/Lead source-of-truth hints. */
export function AdminTab({ projectId, kind, canUpdate }: { projectId: string; kind: Kind; canUpdate: boolean }) {
  const { data, refresh } = useResource<ProjectAdmin & { source?: AdminSource }>(`/api/projects/${projectId}/admin`);
  const [now] = useState(() => Date.now());
  if (!data) return <PageLoader variant="card" />;
  const common = { projectId, canUpdate, onSaved: refresh };
  const src = data.source;

  if (kind === "insurance") {
    const expiry = data.insurance.expiryDate ? new Date(data.insurance.expiryDate).getTime() : 0;
    const days = expiry ? Math.ceil((expiry - now) / 86_400_000) : null;
    const banner = days === null ? null : days < 0 ? <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">Expired</span> : days <= 30 ? <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">Expires in {days} days</span> : null;
    return <SectionForm {...common} section="insurance" title="Insurance Details" values={data.insurance} fields={INSURANCE} banner={banner} />;
  }

  if (kind === "loan") {
    const emi = monthly(data.loan.amount, data.loan.interestRate, data.loan.tenureMonths);
    const loanBanner = (
      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
        {src && src.netAfterSubsidy > 0 && (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
            Net Project Cost: {formatCurrency(src.netAfterSubsidy)}
          </span>
        )}
        {emi > 0 && <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#007aff]">Est. EMI ₹{emi.toLocaleString("en-IN")}/mo</span>}
      </div>
    );
    return <SectionForm {...common} section="loan" title="Loan / Finance" values={data.loan} fields={LOAN} toggle={{ name: "required", label: "Customer needs a loan" }} banner={loanBanner} />;
  }

  const subsidyBanner = src?.subsidyFrom ? (
    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#007aff]">
      From {src.subsidyFrom === "proposal" ? "Proposal" : "Lead"}: {src.subsidyApplicable ? `Eligible (${formatCurrency(src.expectedSubsidy)})` : "Not Eligible"}
    </span>
  ) : null;

  return <SectionForm {...common} section="subsidy" title="MNRE / Subsidy" values={data.subsidy} fields={SUBSIDY} toggle={{ name: "applicable", label: "Subsidy applicable" }} checklist={CHECKLIST} banner={subsidyBanner} />;
}
