import { z } from "zod";
import { CONSUMER_TYPES, PRICING_MODES, PROPOSAL_FORMATS, PROPOSAL_STATUSES, SECTIONS } from "./constants";

const text = (max = 300) => z.string().trim().max(max);
const money = z.coerce.number().min(0).max(1e11);
const percent = z.coerce.number().min(0).max(100);

const bomItem = z.object({
  itemDescription: text(),
  specifications: text(500).default(""),
  make: text().default(""),
  warranty: text().default(""),
  capacity: text().default(""),
  unit: text(20).default("NOS"),
  // Free text is allowed ("As per design"); pricing counts such a row once.
  qty: z.union([z.number().min(0).max(1e6), text(60)]).default(1),
  purchasePrice: money.default(0),
  gstRate: percent.default(18),
});

/** Every section is optional: a save sends only what that editor tab changed. No defaults at this level. */
export const configPatchSchema = z
  .object({
    company: z.object({
      firmName: text(), address: text(500), contactNumbers: text(), email: text(), gstin: text(30), pan: text(20), owners: text(),
      bankName: text().default(""), accountHolder: text().default(""), accountNumber: text(40).default(""), ifsc: text(20).default(""), branch: text().default(""),
    }),
    consumerType: z.enum(CONSUMER_TYPES),
    proposalFormat: z.enum(PROPOSAL_FORMATS),
    pricing: z.object({
      mode: z.enum(PRICING_MODES),
      capacityKW: z.coerce.number().min(0).max(1e6),
      ratePerWatt: money,
      gstRate: percent,
      discount: money,
      centralSubsidy: money,
      stateSubsidy: money,
      msmeSubsidyPercent: percent,
      msmeSubsidyAmount: money,
      markup: money,
      electricityRate: money,
      sunnyDaysPerYear: z.coerce.number().int().min(0).max(366),
      dailyUnitsPerKW: z.coerce.number().min(0).max(24),
      rooftopAreaSqFt: money,
    }),
    bomItems: z.array(bomItem).max(200),
    /** Uploaded component datasheets; the files live in storage, managed by `datasheets.ts`. */
    datasheets: z.array(z.object({ id: z.uuid(), name: text(), componentType: text(), mime: text(40), size: z.number().min(0) })).max(30),
    milestones: z.array(z.object({ label: text(), percentage: percent })).max(20),
    schedule: z.object({ feasibility: money, materialDispatch: money, installation: money, commissioning: money }),
    warranty: z.object({ module: text(), inverter: text(), system: text() }),
    included: z.array(text()).max(50),
    notIncluded: z.array(text()).max(50),
    scopeMatrix: z.array(z.object({ item: text(), contractor: z.boolean(), client: z.boolean(), note: text() })).max(50),
    checklist: z.array(z.object({ name: text(), required: z.boolean(), submitted: z.boolean() })).max(50),
    sections: z.record(z.enum(SECTIONS), z.boolean()),
    paymentTerms: text(3000),
    notes: text(3000),
  })
  .partial();

export const updateProposalSchema = z.object({
  status: z.enum(PROPOSAL_STATUSES).optional(),
  version: z.string().trim().min(1).max(20).optional(),
  validUntil: z.iso.date().nullable().optional(),
  config: configPatchSchema.optional(),
});

export type ProposalConfig = Required<z.infer<typeof configPatchSchema>>;
export type UpdateProposalInput = z.infer<typeof updateProposalSchema>;
