import { requirePage } from "@/core/auth/require-page";
import { customersService } from "@/modules/customers/service";
import { leadsService } from "@/modules/leads/service";
import { ProposalDocument } from "@/modules/proposals/print/document";
import { buildModel } from "@/modules/proposals/print/model";
import { proposalsService } from "@/modules/proposals/service";
import { brandingFlags } from "@/modules/tenants/branding";
import { getCompany } from "@/modules/tenants/company";

export const metadata = { title: "Proposal" };

export default async function PrintProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { actor } = await requirePage("proposals");
  const proposal = await proposalsService.get(actor, (await params).id);
  const service = proposal.entityType === "lead" ? leadsService : customersService;
  const [client, company, has] = await Promise.all([
    service.find(actor, proposal.entityId),
    getCompany(actor.tenantId),
    brandingFlags(actor.tenantId),
  ]);
  return <ProposalDocument m={buildModel({ proposal, client, company, logoUrl: has.logo ? "/api/branding/logo" : "", stampUrl: has.stamp ? "/api/branding/stamp" : "" })} />;
}
