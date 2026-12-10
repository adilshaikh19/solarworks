import { describe, expect, it } from "vitest";
import type { LeadRow } from "./lead-config";
import { computeLeadStats, telHref, whatsappHref } from "./lead-stats";

const makeLead = (overrides: Partial<LeadRow> = {}): LeadRow => ({
  id: "1",
  name: "Test Lead",
  email: null,
  phone: "9876543210",
  address: null,
  city: "Jaipur",
  state: "RJ",
  status: "new",
  assignedTo: null,
  assigneeName: null,
  updatedAt: "2026-01-01T00:00:00Z",
  createdAt: "2026-01-01T00:00:00Z",
  systemSize: "5kW",
  estimatedValue: 250000,
  propertyType: "residential",
  gridType: "on_grid",
  monthlyBill: 4500,
  sanctionedLoad: "5kW",
  roofType: "rcc",
  subsidyRequired: true,
  discom: null,
  consumerNumber: null,
  nextFollowUpAt: null,
  notes: null,
  priority: "medium",
  source: "website",
  isConverted: false,
  ...overrides,
});

describe("computeLeadStats", () => {
  it("excludes lost and archived leads from active pipeline value and hot count", () => {
    const rows = [
      makeLead({ id: "1", status: "new", priority: "high", estimatedValue: 300000 }),
      makeLead({ id: "2", status: "site-visit", priority: "urgent", estimatedValue: 500000 }),
      makeLead({ id: "3", status: "won", isConverted: true, estimatedValue: 400000 }),
      makeLead({ id: "4", status: "lost", priority: "urgent", estimatedValue: 900000 }),
    ];

    expect(computeLeadStats(rows, 12)).toEqual({
      total: 12,
      pipelineValue: 1200000,
      hotCount: 2,
      siteVisitCount: 1,
      wonCount: 1,
    });
  });
});

describe("phone link helpers", () => {
  it("normalizes 10-digit Indian numbers for WhatsApp", () => {
    expect(whatsappHref("98765-43210")).toBe("https://wa.me/919876543210");
    expect(whatsappHref("+91 98765 43210")).toBe("https://wa.me/919876543210");
    expect(whatsappHref("12345")).toBeNull();
  });

  it("formats tel links safely", () => {
    expect(telHref("+91 98765 43210")).toBe("tel:+919876543210");
    expect(telHref("")).toBeNull();
  });
});
