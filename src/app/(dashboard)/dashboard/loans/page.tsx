import { requirePage } from "@/core/auth/require-page";
import { LoansView } from "@/modules/project-admin/components/loans-view";

export const metadata = { title: "Loans & Financing" };

export default async function Page() {
  await requirePage("payments");
  return <LoansView />;
}
