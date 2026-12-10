import { requirePage } from "@/core/auth/require-page";
import { ProposalsListView } from "@/modules/proposals/components/proposals-list-view";

export const metadata = { title: "Proposals" };

export default async function ProposalsPage() {
  await requirePage("proposals");
  return <ProposalsListView />;
}
