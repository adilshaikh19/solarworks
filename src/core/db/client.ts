import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "../env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pgClient?: postgres.Sql };

/** Lazy singleton so hot reload in dev does not leak connections. */
export function getDb() {
  const env = getEnv();
  globalForDb.pgClient ??= postgres(env.DATABASE_URL, { max: env.NODE_ENV === "production" ? 10 : 3 });
  return drizzle(globalForDb.pgClient, { schema });
}

export type Db = ReturnType<typeof getDb>;
