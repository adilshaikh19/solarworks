import { requirePage } from "@/core/auth/require-page";
import type { PoRow } from "@/modules/purchase-orders/components/types";
import { PoDocument } from "@/modules/purchase-orders/print/po-document";
import { purchaseOrdersService } from "@/modules/purchase-orders/service";
import { brandingFlags } from "@/modules/tenants/branding";
import { getCompany } from "@/modules/tenants/company";

export const metadata = { title: "Purchase Order" };

export default async function PrintPoPage({ params }: { params: Promise<{ id: string }> }) {
  const { actor } = await requirePage("purchase_orders");
  const po = await purchaseOrdersService.get(actor, (await params).id);
  return <PoDocument po={JSON.parse(JSON.stringify(po)) as PoRow} company={await getCompany(actor.tenantId)} logo={(await brandingFlags(actor.tenantId)).logo} />;
}
