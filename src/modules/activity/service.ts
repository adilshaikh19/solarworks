import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import type { Actor } from "@/core/rbac/roles";
import { users } from "../users/schema";
import type { ActivityKind, EntityType } from "./constants";
import { activities } from "./schema";

type Db = Pick<ReturnType<typeof getDb>, "insert">;
type Entry = { entityType: EntityType; entityId: string; kind: ActivityKind; body?: string };

/** No permission checks here: callers must have already authorised access to the entity. */
export const activityService = {
  async log(actor: Actor, entry: Entry, db: Db = getDb()) {
    await db.insert(activities).values({ ...entry, tenantId: actor.tenantId, createdBy: actor.userId });
  },

  listFor(actor: Actor, entityType: EntityType, entityId: string) {
    return getDb()
      .select({
        id: activities.id,
        kind: activities.kind,
        body: activities.body,
        createdAt: activities.createdAt,
        author: users.name,
      })
      .from(activities)
      .leftJoin(users, eq(users.id, activities.createdBy))
      .where(and(eq(activities.tenantId, actor.tenantId), eq(activities.entityType, entityType), eq(activities.entityId, entityId)))
      .orderBy(desc(activities.createdAt))
      .limit(200);
  },
};
