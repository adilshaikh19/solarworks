import { z } from "zod";
import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { loadDatasheet, removeDatasheet } from "@/modules/proposals/datasheets";

type Ctx = { params: Promise<{ id: string; sheetId: string }> };
const ids = async (ctx: Ctx) => {
  const p = await ctx.params;
  return [z.uuid().parse(p.id), z.uuid().parse(p.sheetId)] as const;
};

export const GET = route<Ctx>(async (_req, ctx) => {
  const [id, sheetId] = await ids(ctx);
  const { sheet, bytes } = await loadDatasheet(await getActor(), id, sheetId);
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": sheet.mime, "Content-Disposition": `inline; filename="${sheet.id}"`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=60" },
  });
});

export const DELETE = route<Ctx>(async (_req, ctx) => {
  const [id, sheetId] = await ids(ctx);
  return removeDatasheet(await getActor(), id, sheetId);
});
