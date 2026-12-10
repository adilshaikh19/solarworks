import { describe, expect, it } from "vitest";
import { invoiceTotals, round2, shownStatus, statusAfterPayment } from "./calc";

const line = { description: "x", quantity: 1, unitPrice: 0, discountPercent: 0, taxPercent: 0 };

describe("invoiceTotals", () => {
  it("applies discount before tax per line", () => {
    const t = invoiceTotals([{ ...line, quantity: 2, unitPrice: 1000, discountPercent: 10, taxPercent: 18 }]);
    expect(t).toMatchObject({ subTotal: 2000, discountTotal: 200, taxTotal: 324, grandTotal: 2124 });
    expect(t.items[0]!.amount).toBe(2124);
  });

  it("sums several lines and keeps 0% tax at zero", () => {
    const t = invoiceTotals([{ ...line, unitPrice: 500 }, { ...line, unitPrice: 250.5, taxPercent: 5 }]);
    expect(t.grandTotal).toBe(round2(500 + 250.5 + 12.53));
    expect(t.taxTotal).toBe(12.53);
  });
});

describe("status", () => {
  const base = { status: "issued", dueDate: "2026-01-10", grandTotal: 1000, amountPaid: 0 };
  it("moves through partial and paid", () => {
    expect(statusAfterPayment({ ...base, amountPaid: 400 })).toBe("partially_paid");
    expect(statusAfterPayment({ ...base, amountPaid: 1000 })).toBe("paid");
    expect(statusAfterPayment({ ...base, status: "draft" })).toBe("draft");
  });
  it("shows overdue only when unpaid and late", () => {
    expect(shownStatus(base, "2026-01-11")).toBe("overdue");
    expect(shownStatus(base, "2026-01-10")).toBe("issued");
    expect(shownStatus({ ...base, status: "paid", amountPaid: 1000 }, "2026-02-01")).toBe("paid");
  });
});
