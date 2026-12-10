import { and, eq, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { errors } from "../errors";
import { assertCan } from "../rbac/can";
import type { Actor, Role } from "../rbac/roles";
import type { ListQuery, Page } from "./pagination";

type Repo<R, I> = {
  table: object;
  list(tenantId: string, q: ListQuery, filter?: SQL): Promise<Page<R>>;
  get(tenantId: string, id: string): Promise<R | undefined>;
  create(tenantId: string, values: I): Promise<R>;
  update(tenantId: string, id: string, values: Partial<I>): Promise<R | undefined>;
};

type Config<R, I, Q> = {
  resource: string;
  label: string;
  repo: Repo<R, I>;
  filter?: (q: Q) => SQL | undefined;
  /** Status that "delete" moves a record to (default "inactive"): other records point at these rows. */
  closedStatus?: string;
  /** Roles outside `seesAll` only see rows assigned to them (needs an `assignedTo` column). */
  assignedOnly?: { seesAll: (role: Role) => boolean };
  /** Fill in server-side values (numbers, timestamps) before insert/update. */
  prepareCreate?: (actor: Actor, input: I) => Promise<I> | I;
  prepareUpdate?: (actor: Actor, input: Partial<I>, row: R) => Promise<Partial<I>> | Partial<I>;
  /** Add joined display fields (project name, assignee name...) to rows. */
  decorate?: (actor: Actor, rows: R[]) => Promise<R[]>;
};

/**
 * Plain CRUD with RBAC and tenant scope, for modules without their own workflow
 * (vendors, inventory items, tasks, service requests, work orders).
 */
export function createSimpleService<R, I extends { status?: string }, Q extends ListQuery>(config: Config<R, I, Q>) {
  const { resource, label, repo } = config;
  const decorate = async (actor: Actor, rows: R[]) => (config.decorate ? config.decorate(actor, rows) : rows);
  const sees = (actor: Actor) => !config.assignedOnly || config.assignedOnly.seesAll(actor.role);

  const find = async (actor: Actor, id: string): Promise<R> => {
    const row = await repo.get(actor.tenantId, id);
    const mine = row && (sees(actor) || (row as { assignedTo?: string | null }).assignedTo === actor.userId);
    if (!row || !mine) throw errors.notFound(`${label} not found`);
    return row;
  };

  return {
    find,
    async list(actor: Actor, query: Q): Promise<Page<R>> {
      assertCan(actor, resource, "read");
      const assignedTo = (repo.table as { assignedTo?: AnyPgColumn }).assignedTo;
      const own = !sees(actor) && assignedTo ? eq(assignedTo, actor.userId) : undefined;
      const page = await repo.list(actor.tenantId, query, and(config.filter?.(query), own));
      return { ...page, items: await decorate(actor, page.items) };
    },
    async get(actor: Actor, id: string): Promise<R> {
      assertCan(actor, resource, "read");
      return (await decorate(actor, [await find(actor, id)]))[0]!;
    },
    async create(actor: Actor, input: I): Promise<R> {
      assertCan(actor, resource, "create");
      const row = await repo.create(actor.tenantId, config.prepareCreate ? await config.prepareCreate(actor, input) : input);
      return (await decorate(actor, [row]))[0]!;
    },
    async update(actor: Actor, id: string, input: Partial<I>): Promise<R> {
      assertCan(actor, resource, "update");
      const before = await find(actor, id);
      const values = config.prepareUpdate ? await config.prepareUpdate(actor, input, before) : input;
      const after = (await repo.update(actor.tenantId, id, values)) ?? before;
      return (await decorate(actor, [after]))[0]!;
    },
    async deactivate(actor: Actor, id: string) {
      assertCan(actor, resource, "delete");
      await find(actor, id);
      await repo.update(actor.tenantId, id, { status: config.closedStatus ?? "inactive" } as Partial<I>);
      return { id };
    },
  };
}
