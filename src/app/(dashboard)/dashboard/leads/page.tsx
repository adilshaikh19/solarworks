import { requirePage } from "@/core/auth/require-page";
import { LeadsView } from "@/modules/leads/components/leads-view";

export const metadata = { title: "Leads" };

export default async function LeadsPage() {
  const { may } = await requirePage("leads");
  return <LeadsView canCreate={may("create")} canDelete={may("delete")} canUpdate={may("update")} />;
}
