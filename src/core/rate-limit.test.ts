import { describe, expect, it } from "vitest";
import { allow } from "./rate-limit";

describe("allow", () => {
  it("blocks after max calls inside the window and recovers after it", () => {
    expect([1, 2, 3].map((n) => allow("k", 2, 1000, n))).toEqual([true, true, false]);
    expect(allow("k", 2, 1000, 1500)).toBe(true);
  });
});
