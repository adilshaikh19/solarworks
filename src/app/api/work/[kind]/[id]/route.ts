import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { WORK_KINDS } from "@/modules/work/constants";
import { workService } from "@/modules/work/service";

type Ctx = { params: Promise<{ kind: string; id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const { kind, id } = await params;
  return workService.get(await getActor(), z.enum(WORK_KINDS).parse(kind), z.uuid().parse(id));
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const { kind, id } = await params;
  return workService.update(await getActor(), z.enum(WORK_KINDS).parse(kind), z.uuid().parse(id), await parseBody(req, z.unknown()));
});
