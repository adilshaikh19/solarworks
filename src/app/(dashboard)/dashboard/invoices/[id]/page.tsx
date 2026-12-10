import { requirePage } from "@/core/auth/require-page";
import { InvoiceDetail } from "@/modules/invoices/components/invoice-detail";

export const metadata = { title: "Invoice" };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("invoices");
  return <InvoiceDetail id={(await params).id} canUpdate={may("update")} canDelete={may("delete")} canPay={may("create", "payments")} />;
}
