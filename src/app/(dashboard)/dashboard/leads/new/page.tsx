import { redirect } from "next/navigation";
import { requirePage } from "@/core/auth/require-page";
import { LeadNewDrawer } from "@/modules/leads/components/lead-new-views";
import { LeadsView } from "@/modules/leads/components/leads-view";

export const metadata = { title: "New Lead" };

export default async function NewLeadPage() {
  const { may } = await requirePage("leads");
  if (!may("create")) redirect("/dashboard/leads");
  return (
    <>
      <LeadsView canCreate={may("create")} canUpdate={may("update")} canDelete={may("delete")} />
      <LeadNewDrawer direct />
    </>
  );
}
