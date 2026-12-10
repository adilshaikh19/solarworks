import type { BoqLine } from "../calc";

export type BoqRow = {
  id: string; number: string; projectId: string; title: string; version: string; status: string;
  items: BoqLine[]; materialCost: number; wastageCost: number; totalCost: number; notes: string | null;
};
