import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Local-disk storage. To use S3 or similar, replace these three functions. */
const root = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "uploads");
// Keys are built from database UUIDs only, never from user-supplied file names.
const target = (tenantId: string, id: string) => path.join(root(), tenantId, id);

export const storage = {
  async put(tenantId: string, id: string, bytes: Uint8Array) {
    await mkdir(path.join(root(), tenantId), { recursive: true });
    await writeFile(target(tenantId, id), bytes);
  },
  get: (tenantId: string, id: string) => readFile(target(tenantId, id)),
  remove: (tenantId: string, id: string) => rm(target(tenantId, id), { force: true }),
};
