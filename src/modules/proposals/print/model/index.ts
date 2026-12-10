import { bomPages } from "./bom";
import { energyUsage, financialOutcome, solarSimulation } from "./charts";
import { identity } from "./identity";
import { money } from "./money";
import type { PrintInput } from "./types";

export type { PrintInput } from "./types";

/** Everything the print pages read, computed once on the server. */
export function buildModel(input: PrintInput) {
  const base = { ...identity(input), ...money(input) };
  const chart = { ...base, grandTotal: input.proposal.totals.grandTotal };
  return {
    ...base,
    ...energyUsage(chart),
    ...solarSimulation(chart),
    ...financialOutcome(chart),
    ...bomPages(input.proposal.config.bomItems),
    sections: input.proposal.config.sections,
    proposalId: input.proposal.id,
    datasheets: input.proposal.config.datasheets ?? [],
    compact: input.proposal.config.proposalFormat === "7_PAGE_COMPACT",
  };
}

export type Model = ReturnType<typeof buildModel>;
