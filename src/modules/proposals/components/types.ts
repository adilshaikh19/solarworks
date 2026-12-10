import type { calculate } from "../calc";
import type { ProposalConfig } from "../validators";

export type Draft = { config: ProposalConfig; validUntil: string | null };
export type Totals = ReturnType<typeof calculate>;

export type EditorProps = {
  proposalId: string;
  draft: Draft;
  totals: Totals;
  setConfig: (patch: Partial<ProposalConfig>) => void;
};

export type ProposalRow = {
  id: string;
  entityType: "lead" | "customer";
  entityId: string;
  status: string;
  version: string;
  grandTotal: number;
  validUntil: string | null;
  config: ProposalConfig;
  createdAt: string;
};

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
