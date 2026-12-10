import type { NextRequest } from "next/server";
import type { z } from "zod";
import { errors } from "../errors";

/** Validate the JSON body. ZodError is turned into a 400 by `route()`. */
export async function parseBody<S extends z.ZodType>(req: NextRequest, schema: S): Promise<z.infer<S>> {
  const json: unknown = await req.json().catch(() => {
    throw errors.badRequest("Body must be valid JSON");
  });
  return schema.parse(json);
}

/** Validate the query string (`?page=2&search=foo`). */
export function parseQuery<S extends z.ZodType>(req: NextRequest, schema: S): z.infer<S> {
  return schema.parse(Object.fromEntries(req.nextUrl.searchParams));
}
