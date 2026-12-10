import { describe, expect, it } from "vitest";
import { slugify, uniqueSlug } from "./slug";

describe("slugify", () => {
  it("lowercases, strips punctuation and accents", () => {
    expect(slugify("Sun Power Pvt. Ltd!")).toBe("sun-power-pvt-ltd");
    expect(slugify("Café Solar")).toBe("cafe-solar");
  });

  it("never returns leading/trailing dashes", () => {
    expect(slugify("  --Hello--  ")).toBe("hello");
  });
});

describe("uniqueSlug", () => {
  it("appends a short suffix and falls back when the name has no letters", () => {
    expect(uniqueSlug("Acme")).toMatch(/^acme-[a-z0-9]{1,4}$/);
    expect(uniqueSlug("!!!")).toMatch(/^company-/);
  });
});
