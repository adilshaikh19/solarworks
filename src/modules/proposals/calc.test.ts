import { describe, expect, it } from "vitest";
import { calculate } from "./calc";
import { defaultConfig } from "./defaults";
import type { ProposalConfig } from "./validators";

const config = (pricing: Partial<ProposalConfig["pricing"]> = {}) => {
  const base = defaultConfig();
  return { ...base, pricing: { ...base.pricing, capacityKW: 5, ...pricing } };
};

describe("proposal pricing", () => {
  it("prices per watt with GST, subsidy and milestones", () => {
    const r = calculate(config({ centralSubsidy: 78000 }));
    expect(r.basePlantCost).toBe(124000);
    expect(r.gstAmount).toBe(11036);
    expect(r.grandTotal).toBe(135036);
    expect(r.effectiveCost).toBe(57036);
    expect(r.annualUnits).toBe(7425);
    expect(r.milestones[0]?.amount).toBe(13504);
  });

  it("allows 0% GST", () => {
    expect(calculate(config({ gstRate: 0 })).gstAmount).toBe(0);
  });

  it("prices from the bill of materials plus markup", () => {
    const item = { itemDescription: "Panel", specifications: "", make: "", warranty: "", capacity: "", unit: "NOS", qty: 10, purchasePrice: 1000, gstRate: 18 };
    const r = calculate({ ...config({ mode: "bom_markup", markup: 2000 }), bomItems: [item] });
    expect(r.grandTotal).toBe(13800);
  });
});
