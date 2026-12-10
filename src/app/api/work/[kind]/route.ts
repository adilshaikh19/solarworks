import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { WORK_KINDS } from "@/modules/work/constants";
import { workService } from "@/modules/work/service";
import { parentSchema } from "@/modules/work/validators";

type Ctx = { params: Promise<{ kind: string }> };
const kindOf = async (ctx: Ctx) => z.enum(WORK_KINDS).parse((await ctx.params).kind);

export const GET = route<Ctx>(async (req, ctx) => workService.list(await getActor(), await kindOf(ctx), parseQuery(req, parentSchema)));

export const POST = route<Ctx>(async (req, ctx) => {
  const body = await parseBody(req, parentSchema.loose());
  return workService.create(await getActor(), await kindOf(ctx), parentSchema.parse(body), body);
});
