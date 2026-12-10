import type { ProposalConfig } from "./validators";

type Item = ProposalConfig["bomItems"][number];

export function bomSummary(items: Item[], markup: number) {
  let base = 0;
  let gst = 0;
  for (const item of items) {
    const qty = Number(item.qty);
    const amount = item.purchasePrice * (Number.isFinite(qty) && qty > 0 ? qty : 1);
    base += amount;
    gst += (amount * item.gstRate) / 100;
  }
  return { base: Math.round(base), gst: Math.round(gst), cost: Math.round(base + gst), selling: Math.round(base + gst + markup) };
}

/** The single pricing engine: the server stores its result, the editor previews with it. */
export function calculate({ pricing: p, bomItems, milestones }: Pick<ProposalConfig, "pricing" | "bomItems" | "milestones">) {
  const bom = bomSummary(bomItems, p.markup);
  const watts = p.capacityKW * 1000;
  const useBom = p.mode === "bom_markup" && bom.cost > 0;

  const basePlantCost = useBom ? bom.base : Math.round(watts * p.ratePerWatt);
  const gstAmount = useBom ? bom.gst : Math.round((basePlantCost * p.gstRate) / 100);
  const totalWithGst = useBom ? bom.selling : basePlantCost + gstAmount;

  const msmeSubsidy = p.msmeSubsidyAmount || Math.round((basePlantCost * p.msmeSubsidyPercent) / 100);
  const totalSubsidy = p.centralSubsidy + p.stateSubsidy + msmeSubsidy;
  const grandTotal = Math.max(0, totalWithGst - p.discount);
  const effectiveCost = Math.max(0, grandTotal - totalSubsidy);

  const annualUnits = Math.round(Number((p.capacityKW * p.dailyUnitsPerKW).toFixed(1)) * p.sunnyDaysPerYear);
  const annualSavings = Math.round(annualUnits * p.electricityRate);

  return {
    bom,
    watts,
    basePlantCost,
    gstAmount,
    totalWithGst,
    ratePerWattWithGst: watts > 0 ? Number((totalWithGst / watts).toFixed(4)) : 0,
    msmeSubsidy,
    totalSubsidy,
    grandTotal,
    effectiveCost,
    annualUnits,
    annualSavings,
    paybackYears: annualSavings > 0 ? Number((effectiveCost / annualSavings).toFixed(1)) : 0,
    milestones: milestones.map((m) => ({ ...m, amount: Math.round((grandTotal * m.percentage) / 100) })),
  };
}
