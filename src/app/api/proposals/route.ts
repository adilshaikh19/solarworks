import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { proposalsService } from "@/modules/proposals/service";
import { parentSchema } from "@/modules/work/validators";

export const GET = route(async (req) => proposalsService.list(await getActor(), parseQuery(req, parentSchema)));
export const POST = route(async (req) => proposalsService.create(await getActor(), await parseBody(req, parentSchema)));
