export type BoqLine = {
  itemId: string;
  description: string;
  unit: string;
  quantity: number;
  wastagePercent: number;
  plannedUnitCost: number;
  /** Price agreed with the vendor; falls back to the planned cost while 0. */
  approvedUnitCost: number;
  vendorId: string | null;
  notes: string | null;
};

const round2 = (n: number) => Math.round(n * 100) / 100;
export const effectiveCost = (l: Pick<BoqLine, "plannedUnitCost" | "approvedUnitCost">) => (l.approvedUnitCost > 0 ? l.approvedUnitCost : l.plannedUnitCost);
/** Quantity to buy: the planned quantity plus wastage. */
export const orderQuantity = (l: Pick<BoqLine, "quantity" | "wastagePercent">) => Math.round(l.quantity * (1 + l.wastagePercent / 100) * 1000) / 1000;

/** materialCost = qty × cost; wastageCost = the extra bought for wastage; totalCost = both. */
export function boqTotals(lines: Pick<BoqLine, "quantity" | "wastagePercent" | "plannedUnitCost" | "approvedUnitCost">[]) {
  let material = 0;
  let wastage = 0;
  for (const l of lines) {
    const cost = effectiveCost(l);
    material += l.quantity * cost;
    wastage += l.quantity * (l.wastagePercent / 100) * cost;
  }
  return { materialCost: round2(material), wastageCost: round2(wastage), totalCost: round2(material + wastage) };
}
