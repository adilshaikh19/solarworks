import { requirePage } from "@/core/auth/require-page";
import { ServiceView } from "@/modules/service-requests/components/service-view";

export const metadata = { title: "Service Requests" };

export default async function Page() {
  const { may } = await requirePage("service_requests");
  return <ServiceView canCreate={may("create")} canUpdate={may("update")} />;
}
