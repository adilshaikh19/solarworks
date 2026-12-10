import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { MASTER_META } from "./constants";
import { masters } from "./schema";
import type { CreateMasterInput, ListMastersQuery, UpdateMasterInput } from "./validators";

export const mastersService = {
  async list(actor: Actor, query: ListMastersQuery) {
    assertCan(actor, "masters", "read");
    const db = getDb();
    const parent = alias(masters, "parent");
    const activeOnly = query.includeInactive !== "true";

    const selectRows = () =>
      db
        .select({
          id: masters.id,
          category: masters.category,
          name: masters.name,
          parentId: masters.parentId,
          parentName: parent.name,
          isActive: masters.isActive,
        })
        .from(masters)
        .leftJoin(parent, eq(masters.parentId, parent.id))
        .where(
          and(
            eq(masters.tenantId, actor.tenantId),
            eq(masters.category, query.category),
            activeOnly ? eq(masters.isActive, true) : undefined,
            query.parentId ? eq(masters.parentId, query.parentId) : undefined,
          ),
        )
        .orderBy(asc(masters.name));

    const rows = await selectRows();
    const defaults = MASTER_META[query.category].defaults;

    // Seed sensible defaults once when a tenant opens a customizable category for the first time.
    if (rows.length === 0 && !query.parentId && defaults?.length) {
      const [{ id: anyExisting } = { id: null }] = await db
        .select({ id: masters.id })
        .from(masters)
        .where(and(eq(masters.tenantId, actor.tenantId), eq(masters.category, query.category)))
        .limit(1);

      if (!anyExisting) {
        await db.insert(masters).values(
          defaults.map((name) => ({ tenantId: actor.tenantId, category: query.category, name })),
        );
        return selectRows();
      }
    }

    return rows;
  },

  /** Creates a master entry or returns an existing case-insensitive match to avoid duplicates. */
  async create(actor: Actor, input: CreateMasterInput) {
    assertCan(actor, "masters", "create");
    const db = getDb();
    const parentCond = input.parentId ? eq(masters.parentId, input.parentId) : isNull(masters.parentId);

    const [existing] = await db
      .select({ id: masters.id, category: masters.category, name: masters.name, parentId: masters.parentId, isActive: masters.isActive })
      .from(masters)
      .where(
        and(
          eq(masters.tenantId, actor.tenantId),
          eq(masters.category, input.category),
          parentCond,
          sql`lower(${masters.name}) = lower(${input.name})`,
        ),
      );

    if (existing) {
      if (!existing.isActive) {
        await db.update(masters).set({ isActive: true }).where(eq(masters.id, existing.id));
      }
      return { id: existing.id, category: existing.category, name: existing.name, parentId: existing.parentId };
    }

    const [created] = await db
      .insert(masters)
      .values({
        tenantId: actor.tenantId,
        category: input.category,
        name: input.name,
        parentId: input.parentId ?? null,
      })
      .returning({ id: masters.id, category: masters.category, name: masters.name, parentId: masters.parentId });

    return created!;
  },

  async update(actor: Actor, id: string, input: UpdateMasterInput) {
    assertCan(actor, "masters", "update");
    const [updated] = await getDb()
      .update(masters)
      .set(input)
      .where(and(eq(masters.tenantId, actor.tenantId), eq(masters.id, id)))
      .returning({ id: masters.id, category: masters.category, name: masters.name, parentId: masters.parentId, isActive: masters.isActive });

    if (!updated) throw errors.notFound("Master entry not found");
    return updated;
  },
};
