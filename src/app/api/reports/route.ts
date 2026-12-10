import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { getReports } from "@/modules/reports/service";

const querySchema = z.object({
  range: z.enum(["30d", "90d", "6m", "ytd", "all"]).default("90d"),
});

export const GET = route(async (req) => {
  const { range } = parseQuery(req, querySchema);
  return getReports(await getActor(), range);
});
