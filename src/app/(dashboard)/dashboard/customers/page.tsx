import { requirePage } from "@/core/auth/require-page";
import { CustomersView } from "@/modules/customers/components/customers-view";

export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  const { may } = await requirePage("customers");
  return <CustomersView canCreate={may("create")} canDelete={may("delete")} />;
}
