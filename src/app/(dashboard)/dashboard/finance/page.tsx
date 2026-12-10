import { requirePage } from "@/core/auth/require-page";
import { PaymentsView } from "@/modules/invoices/components/payments-view";

export const metadata = { title: "Finance" };

export default async function FinancePage() {
  await requirePage("payments");
  return <PaymentsView />;
}
