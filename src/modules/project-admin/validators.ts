import { z } from "zod";

const text = (max = 120) => z.string().trim().max(max).default("");
const amount = z.coerce.number().min(0).max(1e11).default(0);
const date = z.union([z.literal(""), z.iso.date()]).default("");

export const LOAN_STATUSES = ["pending", "approved", "disbursed", "rejected"] as const;
export const SUBSIDY_STATUSES = ["Not Applied", "Applied", "Approved", "Received", "Rejected"] as const;

export const insuranceSchema = z.object({
  policyNumber: text(60), companyName: text(), bankName: text(), startDate: date, expiryDate: date, sumInsured: amount,
});
export const loanSchema = z.object({
  required: z.boolean().default(false), financier: text(), amount, interestRate: z.coerce.number().min(0).max(100).default(0),
  tenureMonths: z.coerce.number().int().min(0).max(600).default(0), status: z.enum(LOAN_STATUSES).default("pending"),
});
export const CHECKLIST = [
  ["customerKyc", "Customer KYC complete"], ["billVerified", "Electricity bill verified"], ["portalRegistered", "Portal registration done"],
  ["feasibilityApproved", "Feasibility approval received"], ["vendorFinalized", "Vendor finalized"], ["installed", "Installation completed"],
  ["netMeterInstalled", "Net meter installed"], ["inspectionPassed", "DISCOM inspection passed"], ["commissioningReport", "Commissioning report uploaded"],
  ["claimSubmitted", "Subsidy claim submitted"], ["receivedInBank", "Subsidy received in bank"],
] as const;
export const subsidySchema = z.object({
  applicable: z.boolean().default(false), scheme: text(80), applicationId: text(60), status: z.enum(SUBSIDY_STATUSES).default("Not Applied"),
  expectedAmount: amount, receivedAmount: amount, receivedDate: date,
  checklist: z.partialRecord(z.enum(CHECKLIST.map((c) => c[0]) as [string, ...string[]]), z.boolean()).default({}),
});

export const SECTIONS = { insurance: insuranceSchema, loan: loanSchema, subsidy: subsidySchema } as const;
export type Section = keyof typeof SECTIONS;
export type Insurance = z.infer<typeof insuranceSchema>;
export type Loan = z.infer<typeof loanSchema>;
export type Subsidy = z.infer<typeof subsidySchema>;
export type ProjectAdmin = { insurance: Insurance; loan: Loan; subsidy: Subsidy };

export const saveSectionSchema = z.object({ section: z.enum(["insurance", "loan", "subsidy"]), values: z.unknown() });
export const issueMaterialSchema = z.object({
  itemId: z.uuid(), quantity: z.coerce.number().positive().max(1e9), unitCost: z.coerce.number().min(0).max(1e9).optional(), notes: z.string().trim().max(300).optional(),
});
export type IssueMaterialInput = z.infer<typeof issueMaterialSchema>;
