import { requirePage } from "@/core/auth/require-page";
import { WorkListView } from "@/modules/work/components/work-list-view";

export const metadata = { title: "Surveys" };

export default async function SurveysPage() {
  await requirePage("surveys");
  return <WorkListView kind="surveys" />;
}
