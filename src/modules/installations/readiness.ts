import { READINESS_KEYS, type ChecklistItem, type Readiness } from "./schema";

export const emptyReadiness = (): Readiness => Object.fromEntries(READINESS_KEYS.map((k) => [k, false])) as Readiness;

/** % of readiness gates and checklist items that are done. */
export function readinessPercent(readiness: Readiness, checklist: ChecklistItem[]) {
  const flags = [...READINESS_KEYS.map((k) => readiness[k]), ...checklist.map((c) => c.done)];
  return Math.round((flags.filter(Boolean).length / flags.length) * 100);
}
