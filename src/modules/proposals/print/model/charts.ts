/** Energy usage, solar simulation and 25-year savings figures for the chart pages. */
type Inputs = { capacityKW: number; dailyYield: number; tariffRate: number; year1Savings: number; annualSolarUnits: number; grandTotal: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const USAGE_WEIGHTS = [0.9, 0.85, 0.95, 1.1, 1.25, 1.3, 1.25, 1.15, 1.05, 0.95, 0.85, 0.9];
const SOLAR_FACTORS = [3.4, 4.1, 4.9, 5.4, 5.6, 4.8, 3.8, 3.9, 4.5, 4.8, 4.1, 3.3];
const HOURLY_SOLAR = [0, 0, 0, 0, 0, 0.05, 0.22, 0.45, 0.65, 0.8, 0.88, 0.92, 0.9, 0.84, 0.72, 0.54, 0.32, 0.12, 0.02, 0, 0, 0, 0, 0];
const HOURLY_USAGE = [0.08, 0.07, 0.06, 0.06, 0.08, 0.14, 0.28, 0.34, 0.29, 0.24, 0.22, 0.21, 0.2, 0.2, 0.21, 0.23, 0.26, 0.32, 0.38, 0.42, 0.39, 0.31, 0.2, 0.12];

const roundUp = (n: number, step: number, fallback: number) => Math.ceil(n / step) * step || fallback;

export function energyUsage({ capacityKW, dailyYield, tariffRate, year1Savings }: Inputs) {
  const dailyConsumptionKWh = (capacityKW * dailyYield).toFixed(1);
  const annualConsumptionKWh = Math.round(parseFloat(dailyConsumptionKWh) * 365);
  const annualBillBeforeSolar = Math.round(annualConsumptionKWh * tariffRate);
  const annualBillAfterSolar = Math.max(Math.round(annualBillBeforeSolar - year1Savings), Math.round(annualBillBeforeSolar * 0.1));
  const monthlyUnitsList = MONTHS.map((month, i) => ({ month, units: Math.round((annualConsumptionKWh / 12) * USAGE_WEIGHTS[i]!) }));
  return {
    dailyConsumptionKWh,
    annualConsumptionKWh,
    co2SavedKg: Math.round(annualConsumptionKWh * 0.82),
    annualBillBeforeSolar,
    monthlyBillBeforeSolar: Math.round(annualBillBeforeSolar / 12),
    annualBillAfterSolar,
    roundedMaxAnnualBill: roundUp(Math.max(annualBillBeforeSolar, annualBillAfterSolar, 1000), 25000, 100000),
    monthlyUnitsList,
    maxMonthlyKWh: Math.max(...monthlyUnitsList.map((u) => u.units), 100),
  };
}

const W = 570, H = 120, ORIGIN_X = 45, ORIGIN_Y = 140;

function curve(values: number[], capacityKW: number, max: number) {
  const pts = values.map((f, hr) => {
    const kw = +(capacityKW * f).toFixed(2);
    return { x: +(ORIGIN_X + (hr / 23) * W).toFixed(1), y: +(ORIGIN_Y - (kw / (max || 1)) * H).toFixed(1) };
  });
  const line = pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
  return { line, area: `${line} L ${pts[pts.length - 1]!.x} ${ORIGIN_Y} L ${pts[0]!.x} ${ORIGIN_Y} Z` };
}

export function solarSimulation({ capacityKW, dailyYield, annualSolarUnits }: Inputs) {
  const monthlySolarYieldList = MONTHS.map((month, i) => ({ month, dailyAvg: +(capacityKW * SOLAR_FACTORS[i]!).toFixed(1) }));
  const peak = Math.max(...HOURLY_SOLAR, ...HOURLY_USAGE) * capacityKW;
  const roundedMaxHourlyKW = Math.ceil(Math.max(peak, 1) / 2) * 2;
  const solar = curve(HOURLY_SOLAR, capacityKW, roundedMaxHourlyKW);
  const usage = curve(HOURLY_USAGE, capacityKW, roundedMaxHourlyKW);
  return {
    dailyAvgSolarKWh: (capacityKW * dailyYield).toFixed(1),
    totalAnnualSolarProductionKWh: annualSolarUnits,
    solarExportPct: 53.32,
    selfConsumedPct: 46.68,
    monthlySolarYieldList,
    roundedMaxDailyYield: Math.ceil(Math.max(...monthlySolarYieldList.map((s) => s.dailyAvg), 10) / 10) * 10,
    roundedMaxHourlyKW,
    chartWidth: W,
    chartHeight: H,
    originX: ORIGIN_X,
    originY: ORIGIN_Y,
    solarLinePath: solar.line,
    solarAreaPath: solar.area,
    usageLinePath: usage.line,
    usageAreaPath: usage.area,
  };
}

export function financialOutcome({ year1Savings, grandTotal }: Inputs) {
  const currentYear = new Date().getFullYear();
  const annualLoanRepayment = grandTotal > 0 ? Math.round(grandTotal / 5) : 0;
  const yearlySavingsList = Array.from({ length: 25 }, (_, yr) => ({
    year: currentYear + yr,
    savings: Math.round(year1Savings * Math.pow(1 - 0.007, yr) * Math.pow(1.03, yr)),
    repayment: yr < 5 ? annualLoanRepayment : 0,
  }));
  return {
    currentYear,
    quarterlySavings: Math.round(year1Savings / 4),
    yearlySavingsList,
    cumulative25Years: yearlySavingsList.reduce((sum, y) => sum + y.savings, 0),
    roundedMaxYearlySaving: roundUp(Math.max(...yearlySavingsList.map((y) => y.savings), 1000), 25000, 100000),
  };
}
