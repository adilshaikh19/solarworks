import { requirePage } from "@/core/auth/require-page";
import { workAccess } from "@/core/auth/work-access";
import { LeadDetail } from "@/modules/leads/components/lead-detail";

export const metadata = { title: "Lead" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("leads");
  return (
    <LeadDetail
      id={(await params).id}
      canUpdate={may("update")}
      canDelete={may("delete")} work={workAccess(may)}
      canConvert={may("update") && may("create", "customers")}
    />
  );
}
