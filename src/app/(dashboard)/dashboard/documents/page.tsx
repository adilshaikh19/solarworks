import { requirePage } from "@/core/auth/require-page";
import { DocumentsVaultView } from "@/modules/files/components/documents-vault-view";

export const metadata = { title: "Documents Vault" };

export default async function Page() {
  const { may } = await requirePage("projects");
  return <DocumentsVaultView canUpload={may("update")} />;
}
