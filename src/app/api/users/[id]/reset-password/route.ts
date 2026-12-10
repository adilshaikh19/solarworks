import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { usersService } from "@/modules/users/service";
import { resetPasswordSchema } from "@/modules/users/validators";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const { password } = await parseBody(req, resetPasswordSchema);
  return usersService.resetPassword(await getActor(), id, password);
});
