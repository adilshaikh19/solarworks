import { NextResponse, type NextRequest } from "next/server";
import { toErrorResponse } from "../errors";

type Handler<C> = (req: NextRequest, ctx: C) => Promise<unknown>;

/**
 * Wraps a route handler: returns `{ data }` on success and a uniform
 * `{ error }` body (with the right status) on any thrown error.
 * Return a `Response` yourself to bypass the `{ data }` envelope.
 */
export function route<C = unknown>(handler: Handler<C>) {
  return async (req: NextRequest, ctx: C): Promise<Response> => {
    try {
      const result = await handler(req, ctx);
      return result instanceof Response ? result : NextResponse.json({ data: result });
    } catch (e) {
      const { status, body } = toErrorResponse(e);
      return NextResponse.json(body, { status });
    }
  };
}
