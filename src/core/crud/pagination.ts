import { z } from "zod";

/** Shared list query: used by API routes, UI tables and (later) MCP list tools. */
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).optional(),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  /** `csv` makes list endpoints return a spreadsheet download of every matching row. */
  format: z.enum(["json", "csv"]).default("json"),
});

export type ListQuery = z.infer<typeof listQuerySchema>;

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export function toPage<T>(items: T[], total: number, q: Pick<ListQuery, "page" | "pageSize">): Page<T> {
  return { items, total, page: q.page, pageSize: q.pageSize, pageCount: Math.max(1, Math.ceil(total / q.pageSize)) };
}
