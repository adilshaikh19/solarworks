import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { errors } from "@/core/errors";
import { MAX_FILE_BYTES } from "@/modules/files/constants";
import { filesService } from "@/modules/files/service";
import { parentSchema } from "@/modules/work/validators";

export const GET = route(async (req) => filesService.list(await getActor(), parseQuery(req, parentSchema)));

export const POST = route(async (req) => {
  const actor = await getActor();
  // Reject oversized bodies before buffering them (small allowance for multipart framing).
  if (Number(req.headers.get("content-length")) > MAX_FILE_BYTES + 100_000) throw errors.badRequest("File is too large");
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) throw errors.badRequest("Choose a file");
  return filesService.upload(actor, parseQuery(req, parentSchema), file);
});
