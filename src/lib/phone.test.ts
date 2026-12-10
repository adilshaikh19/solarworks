import { describe, expect, it } from "vitest";
import { phoneError, sanitizePhone } from "./phone";

describe("sanitizePhone", () => {
  it("restores the dial code if the user deletes it", () => {
    expect(sanitizePhone("+91", "98")).toBe("+91");
  });

  it("strips non-digits and caps length by country", () => {
    expect(sanitizePhone("+91", "+91 98765-43210999")).toBe("+919876543210");
    expect(sanitizePhone("+44", "+4412345678901234")).toBe("+44123456789012");
  });
});

describe("phoneError", () => {
  it("requires exactly 10 digits for +91 and +1", () => {
    expect(phoneError("+91", "+919876543210")).toBeNull();
    expect(phoneError("+91", "+91987654")).toMatch(/10 digits/);
  });

  it("accepts 7-12 digits elsewhere", () => {
    expect(phoneError("+44", "+441234567")).toBeNull();
    expect(phoneError("+44", "+44123")).toMatch(/7-12 digits/);
  });
});
