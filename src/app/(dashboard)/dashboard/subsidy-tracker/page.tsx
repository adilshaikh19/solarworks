import { requirePage } from "@/core/auth/require-page";
import { SubsidyTrackerView } from "@/modules/project-admin/components/subsidy-tracker-view";

export const metadata = { title: "Subsidy Tracker" };

export default async function Page() {
  await requirePage("projects");
  return <SubsidyTrackerView />;
}
