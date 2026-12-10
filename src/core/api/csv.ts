import type { Page } from "../crud/pagination";

const cell = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  const s = v instanceof Date ? v.toISOString() : typeof v === "object" ? "" : String(v);
  // Quote everything that could break the row; neutralise spreadsheet formulas (=, +, -, @).
  const safe = /^[=+\-@]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** Rows to CSV. Columns are the scalar fields of the first row (nested objects such as line items are left out). */
export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const keys = Object.keys(rows[0]!).filter((k) => !["tenantId"].includes(k) && (rows[0]![k] === null || typeof rows[0]![k] !== "object" || rows[0]![k] instanceof Date));
  return [keys.join(","), ...rows.map((r) => keys.map((k) => cell(r[k])).join(","))].join("\r\n");
}

/** Walks every page of a list (up to `limit` rows) and returns a CSV download response. */
export async function csvResponse(name: string, fetchPage: (page: number) => Promise<Page<Record<string, unknown>>>, limit = 5000): Promise<Response> {
  const rows: Record<string, unknown>[] = [];
  for (let page = 1; rows.length < limit; page++) {
    const result = await fetchPage(page);
    rows.push(...result.items);
    if (page >= result.pageCount) break;
  }
  return new Response(toCsv(rows.slice(0, limit)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"`, "Cache-Control": "private, no-store" },
  });
}
