import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { WORK_KINDS } from "@/modules/work/constants";
import { listAllWork, workListQuerySchema } from "@/modules/work/list";

type Ctx = { params: Promise<{ kind: string }> };

export const GET = route<Ctx>(async (req, ctx) =>
  listAllWork(await getActor(), z.enum(WORK_KINDS).parse((await ctx.params).kind), parseQuery(req, workListQuerySchema)),
);
