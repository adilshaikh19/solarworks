import { describe, expect, it } from "vitest";
import { AppError } from "../errors";
import { assertCan, can } from "./can";
import type { Actor } from "./roles";

describe("can", () => {
  it("admin can do anything", () => {
    expect(can("admin", "anything", "delete")).toBe(true);
  });

  it("honours resource wildcards and exact grants", () => {
    expect(can("sales_executive", "leads", "delete")).toBe(true);
    expect(can("sales_executive", "customers", "read")).toBe(true);
    expect(can("sales_executive", "customers", "delete")).toBe(false);
  });

  it("denies resources a role has no grant for", () => {
    expect(can("installer", "invoices", "read")).toBe(false);
  });
});

describe("assertCan", () => {
  const actor: Actor = { userId: "u1", tenantId: "t1", role: "installer" };

  it("throws a 403 AppError when denied", () => {
    expect(() => assertCan(actor, "invoices", "read")).toThrow(AppError);
    try {
      assertCan(actor, "invoices", "read");
    } catch (e) {
      expect((e as AppError).status).toBe(403);
    }
  });

  it("passes when allowed", () => {
    expect(() => assertCan(actor, "tasks", "read")).not.toThrow();
  });
});
