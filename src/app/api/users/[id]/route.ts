import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { usersService } from "@/modules/users/service";
import { updateUserSchema } from "@/modules/users/validators";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => usersService.get(await getActor(), (await params).id));

export const PATCH = route<Ctx>(async (req, { params }) =>
  usersService.update(await getActor(), (await params).id, await parseBody(req, updateUserSchema)),
);
