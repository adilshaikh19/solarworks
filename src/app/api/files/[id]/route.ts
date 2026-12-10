import { z } from "zod";
import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { filesService } from "@/modules/files/service";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async ({ params }: Ctx) => z.uuid().parse((await params).id);

export const GET = route<Ctx>(async (_req, ctx) => {
  const file = await filesService.download(await getActor(), await idOf(ctx));
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
});

export const DELETE = route<Ctx>(async (_req, ctx) => filesService.remove(await getActor(), await idOf(ctx)));
