import { requirePage } from "@/core/auth/require-page";
import { VendorsView } from "@/modules/vendors/components/vendors-view";

export const metadata = { title: "Vendors" };

export default async function VendorsPage() {
  const { may } = await requirePage("vendors");
  return <VendorsView canCreate={may("create")} canUpdate={may("update")} />;
}
