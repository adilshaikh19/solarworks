import { requirePage } from "@/core/auth/require-page";
import { PoDetail } from "@/modules/purchase-orders/components/po-detail";

export const metadata = { title: "Purchase Order" };

export default async function PurchaseOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("purchase_orders");
  return <PoDetail id={(await params).id} canUpdate={may("update")} canDelete={may("delete")} />;
}
