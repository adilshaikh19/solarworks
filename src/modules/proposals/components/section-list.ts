import type { SECTIONS } from "../constants";

type Section = { key: (typeof SECTIONS)[number]; title: string; desc: string; mandatory?: boolean };

export const SECTION_LIST: Section[] = [
  { key: "showCover", title: "1. Cover & Hero Overview", desc: "Branded cover art, solar specs, ROI & payback figures, owner details & reference number.", mandatory: true },
  { key: "showAbout", title: "2. About Us & EPC Legacy", desc: "Official corporate introduction, EPC credentials, engineering philosophy and strengths.", mandatory: true },
  { key: "showArchitecture", title: "3. System Architecture & 3D Workflow", desc: "Grid-tie schematic from PV modules to DCDB, Inverter, ACDB, Net Meter, and Grid panel.", mandatory: true },
  { key: "showSimulation", title: "4-6. Solar Simulation & 24h Curves", desc: "Monthly generation curves, 24-hour yield profile, and 25-year lifecycle savings." },
  { key: "showScopeOfWork", title: "7. Scope of Work & Deliverables Matrix", desc: "Demarcation between Contractor scope and Client responsibilities." },
  { key: "showBOM", title: "8. Bill of Materials (BOM) & Hardware Specs", desc: "Itemized components: modules, inverters, structure, cabling, earthing, warranties." },
  { key: "showTimeline", title: "9. Turnkey Timelines & Mandatory Documents", desc: "Stage-wise execution schedule and document checklist." },
  { key: "showQuotation", title: "10. Commercial Quotation & Financial Analysis", desc: "Plant basic value, GST, subsidies, client identity, and acceptance sign-off.", mandatory: true },
  { key: "showPaymentTerms", title: "11. Bank Details & Milestone Payment Schedule", desc: "Bank remittance details and stage-wise payment terms." },
  { key: "showHindiTerms", title: "12. Terms & Conditions (हिंदी संस्करण)", desc: "Standard terms, warranties, and force majeure stipulations in Hindi." },
  { key: "showEnglishTerms", title: "13. Terms & Conditions (English Version)", desc: "Contract provisions, payment terms, and DISCOM liaisoning covenants." },
  { key: "showAcceptance", title: "14. Customer Acceptance & Dual Sign-Off", desc: "Acceptance declaration with client sign-off and company stamp.", mandatory: true },
];
