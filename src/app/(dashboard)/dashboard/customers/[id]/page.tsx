import { requirePage } from "@/core/auth/require-page";
import { workAccess } from "@/core/auth/work-access";
import { CustomerDetail } from "@/modules/customers/components/customer-detail";

export const metadata = { title: "Customer" };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("customers");
  return (
    <CustomerDetail
      id={(await params).id}
      canUpdate={may("update")}
      canDelete={may("delete")}
      work={workAccess(may)}
      canReadProjects={may("read", "projects")}
      canCreateProject={may("create", "projects")}
      canReadInvoices={may("read", "invoices")}
    />
  );
}
