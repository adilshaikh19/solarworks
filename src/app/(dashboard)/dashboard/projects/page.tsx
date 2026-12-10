import { requirePage } from "@/core/auth/require-page";
import { ProjectsView } from "@/modules/projects/components/projects-view";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const { may } = await requirePage("projects");
  return <ProjectsView canCreate={may("create")} canUpdate={may("update")} canDelete={may("delete")} />;
}
