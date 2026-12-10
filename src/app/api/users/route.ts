import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { usersService } from "@/modules/users/service";
import { createUserSchema, usersListQuerySchema } from "@/modules/users/validators";

export const GET = route(async (req) => usersService.list(await getActor(), parseQuery(req, usersListQuerySchema)));

export const POST = route(async (req) => usersService.create(await getActor(), await parseBody(req, createUserSchema)));
