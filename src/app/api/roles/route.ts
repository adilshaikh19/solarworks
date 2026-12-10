import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { rolesService } from "@/modules/users/roles-service";
import { roleInputSchema } from "@/modules/users/validators";

export const GET = route(async () => rolesService.list(await getActor()));
export const POST = route(async (req) => rolesService.create(await getActor(), await parseBody(req, roleInputSchema)));
