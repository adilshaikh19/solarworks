import { describe, expect, it } from "vitest";
import { emptyReadiness, readinessPercent } from "./readiness";

describe("readinessPercent", () => {
  it("counts gates and checklist items together", () => {
    const gates = { ...emptyReadiness(), permitReady: true };
    expect(readinessPercent(emptyReadiness(), [])).toBe(0);
    expect(readinessPercent(gates, [])).toBe(20);
    expect(readinessPercent(gates, [{ label: "a", done: true }, { label: "b", done: true }, { label: "c", done: false }, { label: "d", done: false }, { label: "e", done: false }])).toBe(30);
  });
});
