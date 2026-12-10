import type { Company } from "../../../tenants/company";
import type { Totals } from "../../components/types";
import type { ProposalConfig } from "../../validators";

export type PrintClient = { name: string; phone: string; email: string | null; address: string | null; city: string | null; state: string | null };

export type PrintInput = {
  proposal: { id: string; createdAt: Date | string; validUntil: string | null; version: string; config: ProposalConfig; totals: Totals };
  client: PrintClient;
  company?: Company;
  logoUrl: string;
  stampUrl?: string;
};
