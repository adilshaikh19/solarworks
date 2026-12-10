import { requirePage } from "@/core/auth/require-page";
import { ProposalEditor } from "@/modules/proposals/components/proposal-editor";

export const metadata = { title: "Proposal" };

export default async function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("proposals");
  return <ProposalEditor id={(await params).id} canEdit={may("update")} />;
}
