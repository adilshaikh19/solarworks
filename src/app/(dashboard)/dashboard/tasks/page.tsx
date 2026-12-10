import { requirePage } from "@/core/auth/require-page";
import { TasksView } from "@/modules/tasks/components/tasks-view";

export const metadata = { title: "Tasks" };

export default async function Page() {
  const { may } = await requirePage("tasks");
  return <TasksView canCreate={may("create")} canUpdate={may("update")} />;
}
