import { describe, expect, it } from "vitest";
import { boqTotals, orderQuantity } from "./calc";

describe("boqTotals", () => {
  it("uses the approved cost when set, and adds wastage on top", () => {
    const t = boqTotals([
      { quantity: 10, wastagePercent: 5, plannedUnitCost: 100, approvedUnitCost: 0 },
      { quantity: 2, wastagePercent: 0, plannedUnitCost: 500, approvedUnitCost: 400 },
    ]);
    expect(t).toEqual({ materialCost: 1800, wastageCost: 50, totalCost: 1850 });
  });
  it("orders quantity plus wastage", () => expect(orderQuantity({ quantity: 10, wastagePercent: 5 })).toBe(10.5));
});
