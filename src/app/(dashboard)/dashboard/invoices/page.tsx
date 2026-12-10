import { requirePage } from "@/core/auth/require-page";
import { InvoicesView } from "@/modules/invoices/components/invoices-view";

export const metadata = { title: "Invoices" };

export default async function InvoicesPage() {
  const { may } = await requirePage("invoices");
  return <InvoicesView canCreate={may("create")} />;
}
