import { requirePage } from "@/core/auth/require-page";
import { SurveyDetail } from "@/modules/work/components/survey-detail";

export const metadata = { title: "Site Survey" };

export default async function SurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("surveys");
  return <SurveyDetail id={(await params).id} canUpdate={may("update")} />;
}
