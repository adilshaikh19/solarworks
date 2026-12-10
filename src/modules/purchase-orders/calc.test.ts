import { describe, expect, it } from "vitest";
import { poTotals, statusAfterReceipt } from "./calc";

describe("poTotals", () => {
  it("adds tax per line and shipping on top", () => {
    const t = poTotals([{ quantity: 10, unitPrice: 100, taxPercent: 18 }, { quantity: 2, unitPrice: 50, taxPercent: 0 }], 40);
    expect(t.lineTotals).toEqual([1180, 100]);
    expect(t.subTotal).toBe(1100);
    expect(t.taxTotal).toBe(180);
    expect(t.grandTotal).toBe(1320);
  });
});

describe("statusAfterReceipt", () => {
  it("tracks how much arrived", () => {
    expect(statusAfterReceipt([{ quantity: 5, receivedQty: 0 }])).toBe("issued");
    expect(statusAfterReceipt([{ quantity: 5, receivedQty: 2 }, { quantity: 1, receivedQty: 1 }])).toBe("partially_received");
    expect(statusAfterReceipt([{ quantity: 5, receivedQty: 5 }])).toBe("received");
  });
});
