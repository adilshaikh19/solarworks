"use client";

import { Calendar, FolderKanban, User } from "lucide-react";
import type { Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { cn, formatDate } from "@/lib/utils";
import { priorityCell, statusCell, titleCell } from "@/modules/ops/columns";

export type TaskRow = {
  id: string;
  number: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  projectId: string | null;
  assignedTo: string | null;
  dueDate: string | null;
  projectName: string | null;
  assigneeName: string | null;
};

export type TaskSummary = {
  total: number;
  open: number;
  blocked: number;
  overdue: number;
  done: number;
};

export function isTaskOverdue(t: Pick<TaskRow, "dueDate" | "status">): boolean {
  if (!t.dueDate || t.status === "done" || t.status === "cancelled") return false;
  return t.dueDate < new Date().toISOString().slice(0, 10);
}

export const TASK_COLUMNS: Column<TaskRow>[] = [
  { key: "title", header: "Task", render: (t) => titleCell(t.title, t.number) },
  { key: "project", header: "Project", render: (t) => <span className="text-slate-700">{t.projectName || "—"}</span> },
  { key: "assignee", header: "Assigned To", render: (t) => <span className="text-slate-700">{t.assigneeName || "Unassigned"}</span> },
  { key: "priority", header: "Priority", render: (t) => priorityCell(t.priority) },
  {
    key: "due",
    header: "Due Date",
    render: (t) => {
      if (!t.dueDate) return <span className="text-slate-400">—</span>;
      const overdue = isTaskOverdue(t);
      return <span className={overdue ? "font-semibold text-rose-600" : "text-slate-600"}>{formatDate(t.dueDate)}{overdue ? " · Overdue" : ""}</span>;
    },
  },
  { key: "status", header: "Status", render: (t) => statusCell(t.status) },
];

/** Touch-friendly mobile card for Tasks. */
export function TaskMobileCard({
  task, canEdit, onEdit,
}: {
  task: TaskRow;
  canEdit: boolean;
  onEdit: () => void;
}) {
  const overdue = isTaskOverdue(task);
  return (
    <div
      onClick={() => canEdit && onEdit()}
      className={cn("rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs", canEdit && "cursor-pointer active:bg-slate-50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-slate-500">{task.number}</span>
            <StatusBadge status={task.priority} />
          </div>
          <p className="mt-1 truncate text-[13.5px] font-semibold text-slate-900">{task.title}</p>
          {task.projectName && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] text-slate-500">
              <FolderKanban className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{task.projectName}</span>
            </p>
          )}
        </div>
        <StatusBadge status={task.status} />
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11.5px] text-slate-500">
        <span className="flex items-center gap-1 truncate">
          <User className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{task.assigneeName || "Unassigned"}</span>
        </span>
        {task.dueDate && (
          <span className={cn("flex shrink-0 items-center gap-1", overdue && "font-semibold text-rose-600")}>
            <Calendar className="h-3 w-3" />
            {formatDate(task.dueDate)}
            {overdue ? " · Overdue" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
