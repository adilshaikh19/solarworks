import { DEFAULT_SCOPE } from "./scope-default";
import type { PrintInput } from "./types";

/** Money and energy figures, named as the page templates expect. */
export function money({ proposal }: PrintInput) {
  const { pricing: p, schedule } = proposal.config;
  const t = proposal.totals;
  const capacityKW = p.capacityKW;
  const year1Savings = t.annualSavings;
  const netEffectiveCost = t.effectiveCost;
  const basis = netEffectiveCost > 0 ? netEffectiveCost : t.grandTotal;
  const scheduleTotal = schedule.feasibility + schedule.materialDispatch + schedule.installation + schedule.commissioning;

  return {
    capacityKW,
    capacityStr: `${capacityKW.toFixed(2)}kW`,
    sunnyDays: p.sunnyDaysPerYear,
    dailyYield: p.dailyUnitsPerKW,
    tariffRate: p.electricityRate,
    annualSolarUnits: t.annualUnits,
    year1Savings,
    rooftopAreaSqFt: p.rooftopAreaSqFt,
    centralSubsidy: p.centralSubsidy,
    stateSubsidy: p.stateSubsidy,
    msmeSubsidy: t.msmeSubsidy,
    msmeSubsidyPercent: p.msmeSubsidyPercent,
    discountAmount: p.discount,
    basePlantValue: t.basePlantCost,
    gstPlantValue: t.gstAmount,
    grossPlantValue: t.totalWithGst,
    ratePerWattVal: p.ratePerWatt,
    taxRateVal: p.gstRate,
    rateWithGst: t.ratePerWattWithGst.toFixed(4),
    netPayableAmount: t.grandTotal,
    netEffectiveCost,
    milestonesList: t.milestones,
    roiPct: basis > 0 ? ((year1Savings / basis) * 100).toFixed(1) : "0",
    paybackYears: year1Savings > 0 ? (basis / year1Savings).toFixed(1) : "0",
    scheduleFeasibility: schedule.feasibility,
    scheduleDispatch: schedule.materialDispatch,
    scheduleInstallation: schedule.installation,
    scheduleCommissioning: schedule.commissioning,
    scheduleTotal,
    particularsIncludedList: proposal.config.included,
    particularsNotIncludedList: proposal.config.notIncluded,
    scopeMatrixList: proposal.config.scopeMatrix.length > 0 ? proposal.config.scopeMatrix : DEFAULT_SCOPE,
  };
}
