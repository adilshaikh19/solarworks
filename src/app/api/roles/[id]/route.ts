import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { rolesService } from "@/modules/users/roles-service";
import { roleInputSchema } from "@/modules/users/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => rolesService.update(await getActor(), (await params).id, await parseBody(req, roleInputSchema)));
export const DELETE = route<Ctx>(async (_req, { params }) => rolesService.remove(await getActor(), (await params).id));
