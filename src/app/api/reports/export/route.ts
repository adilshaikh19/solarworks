import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { exportReportCsv } from "@/modules/reports/service";

const querySchema = z.object({
  tab: z.enum(["sales", "projects", "finance", "subsidy_loans", "inventory", "service"]).default("sales"),
  range: z.enum(["30d", "90d", "6m", "ytd", "all"]).default("90d"),
});

export const GET = route(async (req) => {
  const { tab, range } = parseQuery(req, querySchema);
  return exportReportCsv(await getActor(), tab, range);
});
