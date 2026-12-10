import type { User } from "./schema";

/** A user as received over JSON (dates arrive as ISO strings). */
export type UserRow = Omit<User, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
