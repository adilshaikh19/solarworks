import { SECTIONS } from "./constants";
import type { ProposalConfig } from "./validators";

const stages = (rows: [string, number][]) => rows.map(([label, percentage]) => ({ label, percentage }));

export const LT_MILESTONES = stages([
  ["Sign up amount / Booking Advance", 10],
  ["Advance along with Purchase Order", 60],
  ["After Completion of Solar Structure", 25],
  ["Final Testing and Commissioning", 5],
]);

export const HT_MILESTONES = stages([
  ["Advance with Order / Booking", 20],
  ["Material Dispatch to Project Site", 50],
  ["Structure & Panel Mounting Completion", 20],
  ["Testing, HT Sync & Final Commissioning", 10],
]);

const CHECKLIST = [
  "Aadhaar Card", "Electricity Bill", "Passbook Copy", "Passport Size Photo", "Signature on Blank Page", "PAN Card",
  "Phone Number", "Email ID", "Empty Roof Photo (x2)", "Family ID", "Ownership Proof (Registry / PID / Gram Panchayat Letter)",
];

const INCLUDED = [
  "Tier-1 Solar PV Modules (DCR / TopCon Bifacial)",
  "On-Grid Smart Solar Inverter with WiFi Dongle",
  "HDGI / Anodized Aluminum Module Mounting Structure",
  "ACDB & DCDB with Surge Protection Devices (SPD) and Fuses",
  "Copper / XLPE Solar DC & AC Armored Cables",
  "Chemical Earthing Rods & GI Earthing Strips",
  "Lightning Arrester (LA) with Dedicated Down Conductor",
  "Complete Installation, Testing & Commissioning",
  "DISCOM Net Metering Application Liaisoning",
];

const NOT_INCLUDED = [
  "DISCOM Official Net Meter Testing & Application Fees (Direct Online to DISCOM)",
  "Civil masonry / RCC roof puncture restoration work if any",
  "Long distance AC cable laying beyond standard 30 meters",
  "External grid power outage compensation",
];

/** Starting content of a new proposal. Company details are blank: each tenant fills its own. */
export const defaultConfig = (): ProposalConfig => ({
  company: { firmName: "", address: "", contactNumbers: "", email: "", gstin: "", pan: "", owners: "", bankName: "", accountHolder: "", accountNumber: "", ifsc: "", branch: "" },
  consumerType: "LT_DS",
  proposalFormat: "14_PAGE_FULL",
  pricing: {
    mode: "per_watt",
    capacityKW: 0,
    ratePerWatt: 24.8,
    gstRate: 8.9,
    discount: 0,
    centralSubsidy: 0,
    stateSubsidy: 0,
    msmeSubsidyPercent: 0,
    msmeSubsidyAmount: 0,
    markup: 0,
    electricityRate: 8,
    sunnyDaysPerYear: 330,
    dailyUnitsPerKW: 4.5,
    rooftopAreaSqFt: 0,
  },
  bomItems: [],
  datasheets: [],
  milestones: LT_MILESTONES,
  schedule: { feasibility: 20, materialDispatch: 20, installation: 20, commissioning: 20 },
  warranty: {
    module: "30 Years Performance Warranty (Tier-1)",
    inverter: "10 Years On-Site Warranty",
    system: "5 Years Complete System Workmanship & Maintenance",
  },
  included: INCLUDED,
  notIncluded: NOT_INCLUDED,
  scopeMatrix: [],
  checklist: CHECKLIST.map((name) => ({ name, required: true, submitted: false })),
  sections: Object.fromEntries(SECTIONS.map((s) => [s, true])) as Record<(typeof SECTIONS)[number], boolean>,
  paymentTerms: "",
  notes: "",
});
