import { requirePage } from "@/core/auth/require-page";
import { workAccess } from "@/core/auth/work-access";
import { projectTabAccess } from "@/modules/projects/components/project-access";
import { ProjectDetail } from "@/modules/projects/components/project-detail";

export const metadata = { title: "Project" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { may } = await requirePage("projects");
  return <ProjectDetail id={(await params).id} canUpdate={may("update")} canDelete={may("delete")} work={workAccess(may)} access={projectTabAccess(may)} />;
}
