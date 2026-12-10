import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { errors, toErrorResponse } from "./errors";

describe("toErrorResponse", () => {
  it("maps AppError to its status and code", () => {
    const { status, body } = toErrorResponse(errors.notFound("Lead not found"));
    expect(status).toBe(404);
    expect(body.error).toMatchObject({ code: "not_found", message: "Lead not found" });
  });

  it("maps ZodError to 400 with issues", () => {
    const result = z.object({ name: z.string() }).safeParse({});
    const { status, body } = toErrorResponse(result.error);
    expect(status).toBe(400);
    expect(body.error.code).toBe("validation_error");
    expect(Array.isArray(body.error.details)).toBe(true);
  });

  it("hides unknown errors behind a generic 500", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { status, body } = toErrorResponse(new Error("db password leaked"));
    expect(status).toBe(500);
    expect(body.error.message).toBe("Something went wrong");
  });
});
