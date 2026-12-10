import { integer, pgTable, primaryKey, text } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { tenantColumn } from "./tenant-column";

/** One running number per tenant and key, e.g. "invoice:2026". Used for INV-2026-00001 style numbers. */
export const counters = pgTable(
  "counters",
  { tenantId: tenantColumn(), key: text("key").notNull(), value: integer("value").notNull().default(0) },
  (t) => [primaryKey({ columns: [t.tenantId, t.key] })],
);

type Tx = { execute: (query: ReturnType<typeof sql>) => PromiseLike<unknown> };

/** Atomically takes the next number. Pass the surrounding transaction so a rollback gives it back. */
export async function nextNumber(tx: Tx, tenantId: string, key: string): Promise<number> {
  const rows = (await tx.execute(sql`
    insert into counters (tenant_id, key, value) values (${tenantId}, ${key}, 1)
    on conflict (tenant_id, key) do update set value = counters.value + 1
    returning value`)) as unknown as { value: number }[];
  return rows[0]!.value;
}

/** "TSK-2026-00001": yearly running number with a short code. */
export async function yearNumber(tx: Tx, tenantId: string, code: string): Promise<string> {
  const year = new Date().getFullYear();
  return `${code}-${year}-${String(await nextNumber(tx, tenantId, `${code}:${year}`)).padStart(5, "0")}`;
}
