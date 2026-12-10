import { and, eq, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import type { ListQuery, Page } from "@/core/crud/pagination";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor, Role } from "@/core/rbac/roles";
import type { EntityType } from "../activity/constants";
import { activityService } from "../activity/service";
import { assertAssignee, withAssigneeNames } from "./assignees";
import type { AddActivityInput } from "./validators";
import { inList } from "./validators";

type BaseRow = { id: string; status: string; assignedTo: string | null };
type BaseInput = { status?: string; assignedTo?: string | null };

type Repo<R, I> = {
  table: { assignedTo: AnyPgColumn };
  list(tenantId: string, q: ListQuery, filter?: SQL): Promise<Page<R>>;
  get(tenantId: string, id: string): Promise<R | undefined>;
  create(tenantId: string, values: I): Promise<R>;
  update(tenantId: string, id: string, values: Partial<I>): Promise<R | undefined>;
};

type Config<R, I, Q> = {
  resource: string;
  entity: EntityType;
  label: string;
  repo: Repo<R, I>;
  /** Roles that see every record; everyone else only sees records assigned to them. */
  seesAll: (role: Role) => boolean;
  filter: (query: Q) => SQL | undefined;
  /** Throw to block edits (e.g. a converted lead). */
  assertEditable?: (row: R) => void;
};

/** Shared behaviour of "assignable record with a status and a timeline" modules. */
export function createRecordService<R extends BaseRow, I extends BaseInput, Q extends ListQuery & { assignedTo?: string[] }>(
  config: Config<R, I, Q>,
) {
  const { resource, entity, label, repo } = config;

  async function find(actor: Actor, id: string): Promise<R> {
    const row = await repo.get(actor.tenantId, id);
    const visible = row && (config.seesAll(actor.role) || row.assignedTo === actor.userId);
    if (!visible) throw errors.notFound(`${label} not found`);
    return row;
  }

  const view = async (actor: Actor, row: R) => (await withAssigneeNames(actor.tenantId, [row]))[0]!;
  const log = (actor: Actor, entityId: string, kind: Parameters<typeof activityService.log>[1]["kind"], body?: string) =>
    activityService.log(actor, { entityType: entity, entityId, kind, body });

  async function update(actor: Actor, id: string, input: Partial<I>) {
    assertCan(actor, resource, "update");
    const before = await find(actor, id);
    config.assertEditable?.(before);
    if (input.assignedTo) await assertAssignee(actor.tenantId, input.assignedTo);

    const after = (await repo.update(actor.tenantId, id, input)) ?? before;
    if (before.status !== after.status) await log(actor, id, "status_changed", `${before.status} → ${after.status}`);
    else if (before.assignedTo !== after.assignedTo) await log(actor, id, "assigned");
    else await log(actor, id, "updated");
    return view(actor, after);
  }

  return {
    find,
    update,

    async list(actor: Actor, query: Q) {
      assertCan(actor, resource, "read");
      const assigneeFilter = config.seesAll(actor.role)
        ? inList(repo.table.assignedTo, query.assignedTo)
        : eq(repo.table.assignedTo, actor.userId);
      const filter = and(config.filter(query), assigneeFilter);
      const page = await repo.list(actor.tenantId, query, filter);
      return { ...page, items: await withAssigneeNames(actor.tenantId, page.items) };
    },

    async get(actor: Actor, id: string) {
      assertCan(actor, resource, "read");
      return view(actor, await find(actor, id));
    },

    async create(actor: Actor, input: I) {
      assertCan(actor, resource, "create");
      const assignedTo = input.assignedTo ?? actor.userId;
      await assertAssignee(actor.tenantId, assignedTo);
      const row = await repo.create(actor.tenantId, { ...input, assignedTo });
      await log(actor, row.id, "created");
      return view(actor, row);
    },

    /** Records are never hard-deleted: "delete" archives them. */
    async archive(actor: Actor, id: string) {
      assertCan(actor, resource, "delete");
      await find(actor, id);
      await repo.update(actor.tenantId, id, { status: "archived" } as Partial<I>);
      await log(actor, id, "archived");
      return { id };
    },

    async activities(actor: Actor, id: string) {
      assertCan(actor, resource, "read");
      await find(actor, id);
      return activityService.listFor(actor, entity, id);
    },

    async addActivity(actor: Actor, id: string, input: AddActivityInput) {
      assertCan(actor, resource, "update");
      await find(actor, id);
      await log(actor, id, input.kind, input.body);
      return { id };
    },
  };
}
