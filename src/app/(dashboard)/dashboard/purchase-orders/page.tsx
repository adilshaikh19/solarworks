import { requirePage } from "@/core/auth/require-page";
import { PurchaseOrdersView } from "@/modules/purchase-orders/components/purchase-orders-view";

export const metadata = { title: "Purchase Orders" };

export default async function PurchaseOrdersPage() {
  const { may } = await requirePage("purchase_orders");
  return <PurchaseOrdersView canCreate={may("create")} />;
}
