import { and, count, desc, eq, ilike, like, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { customers } from "../customers/schema";
import { leads } from "../leads/schema";
import { projects } from "../projects/schema";
import { users } from "../users/schema";
import { files } from "./schema";

export const vaultQuerySchema = listQuerySchema.extend({
  entityType: z.enum(["lead", "customer", "project"]).optional(),
  kind: z.enum(["pdf", "image", "sheet", "doc"]).optional(),
});
export type VaultQuery = z.infer<typeof vaultQuerySchema>;

export type VaultFileRow = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  entityType: string;
  entityId: string;
  entityName: string;
  uploaderName: string;
  createdAt: Date;
};

function kindFilter(kind?: VaultQuery["kind"]): SQL | undefined {
  if (kind === "pdf") return eq(files.mimeType, "application/pdf");
  if (kind === "image") return like(files.mimeType, "image/%");
  if (kind === "sheet") return or(like(files.mimeType, "%excel%"), like(files.mimeType, "%spreadsheet%"), eq(files.mimeType, "text/csv"));
  if (kind === "doc") return or(like(files.mimeType, "%word%"));
  return undefined;
}

export async function listVaultFiles(actor: Actor, q: VaultQuery) {
  assertCan(actor, "projects", "read");
  const db = getDb();
  const baseWhere = eq(files.tenantId, actor.tenantId);
  const where = and(
    baseWhere,
    q.entityType ? eq(files.entityType, q.entityType) : undefined,
    kindFilter(q.kind),
    q.search ? ilike(files.name, `%${q.search}%`) : undefined,
  );

  const [rows, [totalRow], [summary]] = await Promise.all([
    db
      .select({
        id: files.id,
        name: files.name,
        mimeType: files.mimeType,
        size: files.size,
        entityType: files.entityType,
        entityId: files.entityId,
        createdAt: files.createdAt,
        projectName: projects.name,
        customerName: customers.name,
        leadName: leads.name,
        uploaderName: users.name,
      })
      .from(files)
      .leftJoin(projects, and(eq(files.entityType, "project"), eq(projects.id, files.entityId)))
      .leftJoin(customers, and(eq(files.entityType, "customer"), eq(customers.id, files.entityId)))
      .leftJoin(leads, and(eq(files.entityType, "lead"), eq(leads.id, files.entityId)))
      .leftJoin(users, eq(users.id, files.uploadedBy))
      .where(where)
      .orderBy(desc(files.createdAt))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize),
    db.select({ n: count() }).from(files).where(where),
    db
      .select({
        totalFiles: count(),
        totalBytes: sql<number>`coalesce(sum(${files.size}), 0)::float8`,
        projectFiles: sql<number>`count(*) filter (where ${files.entityType} = 'project')::int`,
        pdfAndImages: sql<number>`count(*) filter (where ${files.mimeType} = 'application/pdf' or ${files.mimeType} like 'image/%')::int`,
      })
      .from(files)
      .where(baseWhere),
  ]);

  const items: VaultFileRow[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    mimeType: r.mimeType,
    size: r.size,
    entityType: r.entityType,
    entityId: r.entityId,
    entityName: r.projectName || r.customerName || r.leadName || "Record",
    uploaderName: r.uploaderName || "System",
    createdAt: r.createdAt,
  }));

  const total = totalRow?.n ?? 0;
  return {
    items,
    total,
    page: q.page,
    pageSize: q.pageSize,
    pageCount: Math.max(1, Math.ceil(total / q.pageSize)),
    summary: {
      totalFiles: summary?.totalFiles ?? 0,
      totalBytes: Number(summary?.totalBytes ?? 0),
      projectFiles: summary?.projectFiles ?? 0,
      pdfAndImages: summary?.pdfAndImages ?? 0,
    },
  };
}
