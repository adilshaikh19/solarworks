import { requirePage } from "@/core/auth/require-page";
import { ReportsView } from "@/modules/reports/components/reports-view";

export const metadata = { title: "Reports & Analytics" };

export default async function Page() {
  await requirePage("analytics");
  return <ReportsView />;
}
