import { sql } from "drizzle-orm";
import { route } from "@/core/api/handler";
import { getDb } from "@/core/db/client";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  await getDb().execute(sql`select 1`);
  return { status: "ok" };
});
