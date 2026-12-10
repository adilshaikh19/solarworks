import { requirePage } from "@/core/auth/require-page";
import { LeadNewDrawer } from "@/modules/leads/components/lead-new-views";

export default async function NewLeadModalPage() {
  const { may } = await requirePage("leads");
  if (!may("create")) return null;
  return <LeadNewDrawer />;
}
