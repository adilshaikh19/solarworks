import { describe, expect, it } from "vitest";
import { licenseOf } from "./license";

const DAY = 86_400_000;
describe("licenseOf", () => {
  const now = Date.UTC(2026, 0, 10);
  it("counts days left in the trial", () => expect(licenseOf("trial", new Date(now + 2.5 * DAY), now)).toEqual({ state: "trial", daysLeft: 3 }));
  it("expires exactly at the end", () => expect(licenseOf("trial", new Date(now), now)).toEqual({ state: "expired" }));
  it("paid never expires", () => expect(licenseOf("paid", new Date(now - DAY), now)).toEqual({ state: "paid" }));
  it("self-hosted copy skips the trial", () => expect(licenseOf("trial", new Date(now - DAY), now, false)).toEqual({ state: "paid" }));
});
