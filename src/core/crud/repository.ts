import { and, asc, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";
import { getDb } from "../db/client";
import { toPage, type ListQuery, type Page } from "./pagination";

/** Any table that has `id` and `tenantId` columns (all business tables do). */
export type TenantTable = PgTable & { id: AnyPgColumn; tenantId: AnyPgColumn };

type Options = {
  /** Columns matched (ILIKE) by the `search` query param. */
  searchColumns?: AnyPgColumn[];
  /** Columns the client may sort by, keyed by the `sort` query param. */
  sortable?: Record<string, AnyPgColumn>;
  /** Column used when no/invalid `sort` is given. */
  defaultSort?: AnyPgColumn;
};

/**
 * Generic tenant-scoped repository. Every query is filtered by `tenantId`,
 * so a module cannot accidentally read another tenant's rows.
 * Modules with extra queries spread this and add their own methods.
 */
export function createRepository<T extends TenantTable>(table: T, options: Options = {}) {
  type Row = T["$inferSelect"];
  type Insert = Omit<T["$inferInsert"], "id" | "tenantId" | "createdAt" | "updatedAt">;

  const inTenant = (tenantId: string, extra?: SQL) => and(eq(table.tenantId, tenantId), extra);
  const byId = (tenantId: string, id: string) => inTenant(tenantId, eq(table.id, id));

  function searchClause(search?: string): SQL | undefined {
    if (!search || !options.searchColumns?.length) return undefined;
    return or(...options.searchColumns.map((c) => ilike(c, `%${search}%`)));
  }

  function orderBy(q: ListQuery): SQL {
    const column = (q.sort && options.sortable?.[q.sort]) || options.defaultSort || table.id;
    return q.order === "asc" ? asc(column) : desc(column);
  }

  return {
    table,
    inTenant,

    async list(tenantId: string, q: ListQuery, filter?: SQL): Promise<Page<Row>> {
      const db = getDb();
      const where = inTenant(tenantId, and(filter, searchClause(q.search)));
      const [items, [count]] = await Promise.all([
        db.select().from(table as PgTable).where(where).orderBy(orderBy(q)).limit(q.pageSize).offset((q.page - 1) * q.pageSize),
        db.select({ n: sql<number>`count(*)::int` }).from(table as PgTable).where(where),
      ]);
      return toPage(items as Row[], count?.n ?? 0, q);
    },

    async get(tenantId: string, id: string): Promise<Row | undefined> {
      const [row] = await getDb().select().from(table as PgTable).where(byId(tenantId, id)).limit(1);
      return row as Row | undefined;
    },

    async create(tenantId: string, values: Insert): Promise<Row> {
      const [row] = await getDb()
        .insert(table as PgTable)
        .values({ ...values, tenantId } as never)
        .returning();
      return row as Row;
    },

    async update(tenantId: string, id: string, values: Partial<Insert>): Promise<Row | undefined> {
      const [row] = await getDb()
        .update(table as PgTable)
        .set(values as never)
        .where(byId(tenantId, id))
        .returning();
      return row as Row | undefined;
    },

    async remove(tenantId: string, id: string): Promise<boolean> {
      const rows = await getDb().delete(table as PgTable).where(byId(tenantId, id)).returning();
      return rows.length > 0;
    },
  };
}

export type Repository<T extends TenantTable> = ReturnType<typeof createRepository<T>>;
