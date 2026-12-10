import data from "./countries.json";
import type { Country } from "./phone";

/** Country list de-duplicated by ISO code (the source data repeats a few codes, e.g. IL). */
export const countries: Country[] = Array.from(new Map((data as Country[]).map((c) => [c.code, c])).values());

export const getCountry = (code: string) => countries.find((c) => c.code === code);
