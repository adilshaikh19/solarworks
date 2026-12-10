import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { listSubsidies, subsidyListQuerySchema } from "@/modules/project-admin/subsidy-list";

export const GET = route(async (req) => listSubsidies(await getActor(), parseQuery(req, subsidyListQuerySchema)));
