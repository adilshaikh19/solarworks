export const MASTER_CATEGORIES = [
  "state",
  "city",
  "discom",
  "lead_source",
  "property_type",
  "grid_type",
  "roof_type",
  "unit",
  "module_type",
  "payment_method",
  "invoice_type",
  "consumer_type",
  "bank",
  "service_category",
  "service_source",
] as const;

export type MasterCategory = (typeof MASTER_CATEGORIES)[number];

type MasterMeta = {
  label: string;
  singular: string;
  parentCategory?: MasterCategory;
  defaults?: readonly string[];
};

export const MASTER_META: Record<MasterCategory, MasterMeta> = {
  state: { label: "States", singular: "State" },
  city: { label: "Cities", singular: "City", parentCategory: "state" },
  discom: { label: "DISCOMs / Utilities", singular: "DISCOM" },
  lead_source: {
    label: "Lead Sources",
    singular: "Lead Source",
    defaults: ["Manual", "Website", "WhatsApp", "Facebook", "Google", "Referral", "Event"],
  },
  property_type: {
    label: "Property Types",
    singular: "Property Type",
    defaults: ["Residential", "Commercial", "Industrial", "Agricultural"],
  },
  grid_type: {
    label: "Grid / System Types",
    singular: "Grid Type",
    defaults: ["On-Grid", "Off-Grid", "Hybrid"],
  },
  roof_type: {
    label: "Roof Types",
    singular: "Roof Type",
    defaults: ["RCC Flat", "Tin Shed", "Elevated Structure", "Ground Mount", "Flat", "Sloped", "Metal", "Tile"],
  },
  unit: {
    label: "Units",
    singular: "Unit",
    defaults: ["pcs", "set", "kg", "meter", "box", "roll"],
  },
  module_type: {
    label: "Module Types",
    singular: "Module Type",
    defaults: ["DCR", "Non-DCR", "Non-DCR Imported"],
  },
  payment_method: {
    label: "Payment Methods",
    singular: "Payment Method",
    defaults: ["Cash", "Check", "Bank Transfer", "UPI", "Credit Card", "Financing", "Rebate"],
  },
  invoice_type: {
    label: "Invoice Types",
    singular: "Invoice Type",
    defaults: ["Advance", "Milestone", "Progress", "Deposit", "Permitting", "Procurement", "Installation", "Completion", "Maintenance", "Warranty"],
  },
  consumer_type: {
    label: "Consumer Types",
    singular: "Consumer Type",
    defaults: ["LT_DS", "LT_NDS", "HT"],
  },
  bank: {
    label: "Banks / Financiers",
    singular: "Bank",
    defaults: [
      "State Bank of India (SBI)",
      "HDFC Bank",
      "ICICI Bank",
      "Bank of Baroda",
      "Canara Bank",
      "Union Bank of India",
      "Punjab National Bank",
      "Axis Bank",
      "Electronica Finance",
      "SIDBI",
    ],
  },
  service_category: {
    label: "Service Categories",
    singular: "Service Category",
    defaults: ["Maintenance", "Warranty Claim", "Inspection", "Repair", "Cleaning", "Inverter Fault", "Generation Drop", "Other"],
  },
  service_source: {
    label: "Service Sources",
    singular: "Service Source",
    defaults: ["Phone", "WhatsApp", "Email", "Customer Portal", "Internal"],
  },
};
