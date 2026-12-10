import { describe, expect, it } from "vitest";
import { lastMonths } from "./stats";

describe("lastMonths", () => {
  it("lists months oldest first across a year boundary", () => {
    expect(lastMonths(4, new Date("2026-02-10T00:00:00Z"))).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
  });
});
