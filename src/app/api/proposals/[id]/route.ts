import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { proposalsService } from "@/modules/proposals/service";
import { updateProposalSchema } from "@/modules/proposals/validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async ({ params }: Ctx) => z.uuid().parse((await params).id);

export const GET = route<Ctx>(async (_req, ctx) => proposalsService.get(await getActor(), await idOf(ctx)));
export const PATCH = route<Ctx>(async (req, ctx) =>
  proposalsService.update(await getActor(), await idOf(ctx), await parseBody(req, updateProposalSchema)),
);
export const DELETE = route<Ctx>(async (_req, ctx) => proposalsService.remove(await getActor(), await idOf(ctx)));
