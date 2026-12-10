import { and, eq } from "drizzle-orm";
import { getAuth } from "@/core/auth/auth";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { accounts, sessions } from "../auth/schema";
import type { CreateUserInput } from "./validators";

/**
 * Creates a user + credential account inside a tenant.
 * Used by tenant registration and by admins adding staff; this is the only
 * way users get created because public sign-up is disabled in Better Auth.
 */
export async function createUserWithPassword(
  tenantId: string,
  input: CreateUserInput & { isSuperAdmin?: boolean; permissions?: string[] | null },
) {
  const ctx = await getAuth().$context;

  if (await ctx.internalAdapter.findUserByEmail(input.email, { includeAccounts: false })) {
    throw errors.conflict("This email is already registered");
  }

  const user = await ctx.internalAdapter.createUser({
    name: input.name,
    email: input.email,
    emailVerified: true,
    tenantId,
    role: input.role,
    isSuperAdmin: input.isSuperAdmin ?? false,
    permissions: input.permissions ?? null,
    isActive: true,
    phone: input.phone ?? null,
    department: input.department ?? null,
  }, { method: "admin" });

  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(input.password),
  });

  return user;
}

/** Signs the user out everywhere (used when deactivating an account). */
export async function revokeSessions(userId: string) {
  await getDb().delete(sessions).where(eq(sessions.userId, userId));
}

/** Admin password reset: hashes via Better Auth and revokes active sessions. */
export async function resetUserPassword(userId: string, newPassword: string) {
  const ctx = await getAuth().$context;
  const hash = await ctx.password.hash(newPassword);
  await getDb()
    .update(accounts)
    .set({ password: hash })
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")));
  await revokeSessions(userId);
}
