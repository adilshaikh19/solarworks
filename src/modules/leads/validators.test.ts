import { describe, expect, it } from "vitest";
import { createLeadSchema, leadsListQuerySchema, updateLeadSchema } from "./validators";

describe("lead validators", () => {
  it("requires name and phone", () => {
    expect(createLeadSchema.safeParse({ name: "Asha" }).success).toBe(false);
  });

  it("turns blank optional fields into null so they can be cleared", () => {
    expect(updateLeadSchema.parse({ email: "", city: "  " })).toEqual({ email: null, city: null });
  });

  it("does not add defaults on partial updates", () => {
    expect(updateLeadSchema.parse({ status: "contacted" })).toEqual({ status: "contacted" });
  });

  it("parses comma-separated multi-select filter values", () => {
    const parsed = leadsListQuerySchema.parse({ status: "new,contacted", priority: "medium,high" });
    expect(parsed.status).toEqual(["new", "contacted"]);
    expect(parsed.priority).toEqual(["medium", "high"]);
  });
});
