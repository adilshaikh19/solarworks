import { fmt } from "../fmt";
import type { PrintInput } from "./types";

const CLEAR_GIF = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const orDash = (v: string | null | undefined) => (v && v.trim() ? v : "-");

/** Who is quoting, for whom, and when. */
export function identity({ proposal, client, company, logoUrl, stampUrl }: PrintInput) {
  const { company: c, consumerType } = proposal.config;
  const firmName = company?.name || c.firmName || "Your Company";
  const created = new Date(proposal.createdAt);
  const validityDays = consumerType === "LT_DS" ? 10 : 20;
  const validUntil = proposal.validUntil ? new Date(proposal.validUntil) : new Date(created.getTime() + validityDays * 86_400_000);
  const rawCategory = consumerType;
  const categoryLabels = { LT_DS: "Domestic (DS)", LT_NDS: "Non-Domestic (NDS)", HT: "HT (High Tension)" };

  return {
    companyName: firmName,
    brandLogoSrc: logoUrl || CLEAR_GIF,
    stampSrc: stampUrl || "",
    brandLogoAlt: firmName,
    companyPhone: orDash(company?.phone || c.contactNumbers),
    companyEmail: orDash(company?.email || c.email),
    companyWebsite: company?.website || "",
    companyAddress: orDash(company?.address || c.address),
    companyGstin: orDash(company?.gstin || c.gstin),
    companyPan: orDash(company?.pan || c.pan),
    companyOwners: orDash(c.owners),
    bankName: orDash(company?.bankName || c.bankName),
    accountNumber: orDash(company?.accountNumber || c.accountNumber),
    ifscCode: orDash(company?.ifsc || c.ifsc),
    branchName: orDash(company?.branch || c.branch),
    accountHolderName: orDash(company?.accountHolder || c.accountHolder || firmName),
    clientName: client.name || "-",
    relativeName: "",
    relationType: "S/O",
    clientPhone: client.phone || "-",
    clientEmail: client.email ?? "",
    clientAddress: orDash(client.address),
    clientCityState: [client.city, client.state].filter(Boolean).join(", ") || "-",
    clientFirmName: "",
    clientIndustryType: "",
    aadhaarNo: "",
    panNo: "",
    gstNo: "",
    loanDetails: {} as Record<string, string | number | undefined>,
    projectRefNo: `PROP-${created.getFullYear()}-${proposal.id.slice(-4).toUpperCase()}`,
    proposalDateStr: created.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    validUntilStr: validUntil.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "2-digit" }),
    isCommercialCategory: consumerType !== "LT_DS",
    getCategoryLabel: () => categoryLabels[rawCategory],
    fmt,
  };
}
