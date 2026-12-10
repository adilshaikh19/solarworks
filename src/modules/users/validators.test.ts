import { describe, expect, it } from "vitest";
import { createUserSchema, updateUserSchema } from "./validators";

const valid = { name: "Asha Rao", email: "  ASHA@Example.com ", password: "longenough1", role: "engineer" };

describe("createUserSchema", () => {
  it("normalises email and accepts a valid user", () => {
    expect(createUserSchema.parse(valid).email).toBe("asha@example.com");
  });

  it("rejects empty roles, short passwords and bad emails", () => {
    expect(() => createUserSchema.parse({ ...valid, role: "" })).toThrow();
    expect(() => createUserSchema.parse({ ...valid, password: "short" })).toThrow();
    expect(() => createUserSchema.parse({ ...valid, email: "nope" })).toThrow();
  });
});

describe("updateUserSchema", () => {
  it("is partial and never accepts email or password changes", () => {
    const parsed = updateUserSchema.parse({ isActive: false, email: "x@y.com", password: "hacked-pass-1" });
    expect(parsed).toEqual({ isActive: false });
  });
});
