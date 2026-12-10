import { requirePage } from "@/core/auth/require-page";
import { InventoryView } from "@/modules/inventory/components/inventory-view";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const { may } = await requirePage("inventory");
  return <InventoryView canCreate={may("create")} canUpdate={may("update")} />;
}
