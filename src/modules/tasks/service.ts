import { and, eq, sql } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createSimpleService } from "@/core/crud/simple-service";
import { getDb } from "@/core/db/client";
import { yearNumber } from "@/core/db/counters";
import { assertCan } from "@/core/rbac/can";
import type { Actor, Role } from "@/core/rbac/roles";
import { assertLinks, stampStatus, withLinkNames } from "../ops/helpers";
import { tasks } from "./schema";
import type { TasksListQuery } from "./validators";

export const tasksRepo = createRepository(tasks, {
  searchColumns: [tasks.title, tasks.number],
  sortable: { dueDate: tasks.dueDate, priority: tasks.priority, createdAt: tasks.createdAt },
  defaultSort: tasks.createdAt,
});

const RULES = { started: ["in_progress"], finished: ["done"] } as const;
const SEES_ALL = (role: Role) => role === "admin" || role === "sales_manager" || role === "engineer" || role === "supervisor";

const base = createSimpleService({
  resource: "tasks",
  label: "Task",
  repo: tasksRepo,
  closedStatus: "cancelled",
  // Managers and engineers see every task; everyone else only theirs.
  assignedOnly: { seesAll: SEES_ALL },
  filter: (q: TasksListQuery) =>
    and(
      q.status ? eq(tasks.status, q.status) : undefined,
      q.priority ? eq(tasks.priority, q.priority) : undefined,
      q.projectId ? eq(tasks.projectId, q.projectId) : undefined,
      q.assignedTo ? eq(tasks.assignedTo, q.assignedTo) : undefined,
    ),
  decorate: (actor, rows) => withLinkNames(actor, rows),
  async prepareCreate(actor, input) {
    await assertLinks(actor, input);
    return { ...input, assignedTo: input.assignedTo ?? actor.userId, number: await yearNumber(getDb(), actor.tenantId, "TSK"), createdBy: actor.userId, ...stampStatus(input.status, undefined, RULES) };
  },
  async prepareUpdate(actor, input, row) {
    await assertLinks(actor, input);
    return { ...input, ...stampStatus(input.status, row, RULES) };
  },
});

export const tasksService = {
  ...base,
  async summary(actor: Actor) {
    assertCan(actor, "tasks", "read");
    const scope = SEES_ALL(actor.role)
      ? eq(tasks.tenantId, actor.tenantId)
      : and(eq(tasks.tenantId, actor.tenantId), eq(tasks.assignedTo, actor.userId));
    const [row] = await getDb()
      .select({
        total: sql<number>`count(*)::int`,
        open: sql<number>`count(*) filter (where ${tasks.status} in ('todo', 'in_progress'))::int`,
        blocked: sql<number>`count(*) filter (where ${tasks.status} = 'blocked')::int`,
        overdue: sql<number>`count(*) filter (where ${tasks.dueDate} < current_date and ${tasks.status} not in ('done', 'cancelled'))::int`,
        done: sql<number>`count(*) filter (where ${tasks.status} = 'done')::int`,
      })
      .from(tasks)
      .where(scope);
    return row ?? { total: 0, open: 0, blocked: 0, overdue: 0, done: 0 };
  },
};
