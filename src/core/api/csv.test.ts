import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

describe("toCsv", () => {
  it("quotes commas and quotes, skips nested objects, defuses formulas", () => {
    const csv = toCsv([{ name: 'Rao, "Ravi"', note: "=1+1", total: -5, items: [{ a: 1 }], gone: null }]);
    expect(csv).toBe('name,note,total,gone\r\n"Rao, ""Ravi""",\'=1+1,-5,');
  });
  it("is empty for no rows", () => expect(toCsv([])).toBe(""));
});
