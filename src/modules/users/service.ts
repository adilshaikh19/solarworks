import { and, eq } from "drizzle-orm";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { createUserWithPassword, resetUserPassword, revokeSessions } from "./create-user";
import { usersRepo } from "./repository";
import { users } from "./schema";
import type { CreateUserInput, UpdateUserInput, UsersListQuery } from "./validators";

async function getOrThrow(actor: Actor, id: string) {
  const user = await usersRepo.get(actor.tenantId, id);
  if (!user) throw errors.notFound("User not found");
  return user;
}

export const usersService = {
  list(actor: Actor, query: UsersListQuery) {
    assertCan(actor, "users", "read");
    const filter = and(
      query.role ? eq(users.role, query.role) : undefined,
      query.status ? eq(users.isActive, query.status === "active") : undefined,
    );
    return usersRepo.list(actor.tenantId, query, filter);
  },

  async get(actor: Actor, id: string) {
    assertCan(actor, "users", "read");
    return getOrThrow(actor, id);
  },

  /** The signed-in user's own profile; always allowed. */
  getSelf(actor: Actor) {
    return getOrThrow(actor, actor.userId);
  },

  async create(actor: Actor, input: CreateUserInput) {
    assertCan(actor, "users", "create");
    const created = await createUserWithPassword(actor.tenantId, input);
    return getOrThrow(actor, created.id);
  },

  async update(actor: Actor, id: string, input: UpdateUserInput) {
    assertCan(actor, "users", "update");
    const target = await getOrThrow(actor, id);

    if (target.isSuperAdmin) {
      if (input.isActive === false || (input.role && input.role !== target.role) || input.permissions !== undefined) {
        throw errors.forbidden("Super Admin cannot be deactivated, demoted, or have access restricted");
      }
    }

    const isSelf = id === actor.userId;
    if (isSelf && (input.isActive === false || (input.role && input.role !== actor.role))) {
      throw errors.badRequest("You cannot change your own role or deactivate yourself");
    }

    const updated = await usersRepo.update(actor.tenantId, id, input);
    if (input.isActive === false) await revokeSessions(id);
    return updated ?? getOrThrow(actor, id);
  },

  async resetPassword(actor: Actor, id: string, password: string) {
    assertCan(actor, "users", "update");
    const target = await getOrThrow(actor, id);
    if (target.isSuperAdmin && id !== actor.userId) {
      throw errors.forbidden("Cannot reset another Super Admin's password");
    }
    await resetUserPassword(id, password);
    return { ok: true };
  },
};
