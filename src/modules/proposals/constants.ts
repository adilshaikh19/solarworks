export const PROPOSAL_STATUSES = ["draft", "sent", "viewed", "accepted", "rejected"] as const;
export const CONSUMER_TYPES = ["LT_DS", "LT_NDS", "HT"] as const;
export const PRICING_MODES = ["per_watt", "bom_markup"] as const;
export const PROPOSAL_FORMATS = ["14_PAGE_FULL", "7_PAGE_COMPACT", "2_PAGE_DS", "3_PAGE_NDS", "3_PAGE_HT", "STANDARD_16PAGE"] as const;
export const SECTIONS = [
  "showCover", "showAbout", "showArchitecture", "showSimulation", "showScopeOfWork", "showBOM",
  "showTimeline", "showQuotation", "showPaymentTerms", "showHindiTerms", "showEnglishTerms", "showAcceptance",
] as const;
