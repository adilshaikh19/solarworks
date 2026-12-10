import { requirePage } from "@/core/auth/require-page";
import type { InvoiceRow } from "@/modules/invoices/components/types";
import { InvoiceDocument } from "@/modules/invoices/print/invoice-document";
import { invoicesService } from "@/modules/invoices/service";
import { brandingFlags } from "@/modules/tenants/branding";
import { getCompany } from "@/modules/tenants/company";

export const metadata = { title: "Invoice" };

export default async function PrintInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { actor } = await requirePage("invoices");
  const invoice = await invoicesService.get(actor, (await params).id);
  return <InvoiceDocument invoice={JSON.parse(JSON.stringify(invoice)) as InvoiceRow} company={await getCompany(actor.tenantId)} branding={await brandingFlags(actor.tenantId)} />;
}
