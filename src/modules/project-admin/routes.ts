import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { projectAdminService as svc } from "./service";
import { issueMaterialSchema, saveSectionSchema } from "./validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => z.uuid().parse((await ctx.params).id);

export const adminRoutes = {
  GET: route<Ctx>(async (_req, ctx) => svc.get(await getActor(), await idOf(ctx))),
  PUT: route<Ctx>(async (req, ctx) => {
    const { section, values } = await parseBody(req, saveSectionSchema);
    return svc.save(await getActor(), await idOf(ctx), section, values);
  }),
};
export const materialRoutes = {
  GET: route<Ctx>(async (_req, ctx) => svc.materials(await getActor(), await idOf(ctx))),
  POST: route<Ctx>(async (req, ctx) => svc.issue(await getActor(), await idOf(ctx), await parseBody(req, issueMaterialSchema))),
};
