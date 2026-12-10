export type TaxMode = "cgst_sgst" | "igst";
export type LineInput = { description: string; hsn?: string; quantity: number; unitPrice: number; discountPercent: number; taxPercent: number };
export type Line = LineInput & { amount: number };

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Split total tax into CGST + SGST (intra-state) or IGST (inter-state). */
export function gstSplit(taxTotal: number, mode: TaxMode = "cgst_sgst") {
  const total = round2(taxTotal);
  if (mode === "igst") return { cgst: 0, sgst: 0, igst: total };
  const cgst = round2(total / 2);
  return { cgst, sgst: round2(total - cgst), igst: 0 };
}

/** One line: quantity x price, less discount, plus tax. */
export function priceLine(l: LineInput) {
  const gross = round2(l.quantity * l.unitPrice);
  const discount = round2((gross * l.discountPercent) / 100);
  const taxable = Math.max(0, gross - discount);
  const tax = round2((taxable * l.taxPercent) / 100);
  return { gross, discount, tax, amount: round2(taxable + tax) };
}

/** Totals of an invoice, with each line's own amount filled in. */
export function invoiceTotals(items: LineInput[]) {
  const lines = items.map((l) => ({ line: l, p: priceLine(l) }));
  const sum = (pick: (p: ReturnType<typeof priceLine>) => number) => round2(lines.reduce((s, { p }) => s + pick(p), 0));
  const subTotal = sum((p) => p.gross);
  const discountTotal = sum((p) => p.discount);
  const taxTotal = sum((p) => p.tax);
  return {
    items: lines.map(({ line, p }): Line => ({ ...line, amount: p.amount })),
    subTotal,
    discountTotal,
    taxTotal,
    grandTotal: round2(subTotal - discountTotal + taxTotal),
  };
}

type StatusInput = { status: string; dueDate: string; grandTotal: number; amountPaid: number };

/** Status a payment leaves behind: paid, partially paid, or back to issued. Drafts and voids never change. */
export function statusAfterPayment({ status, grandTotal, amountPaid }: StatusInput) {
  if (status === "draft" || status === "void") return status;
  if (amountPaid >= grandTotal) return "paid";
  return amountPaid > 0 ? "partially_paid" : "issued";
}

/** What the user sees: unpaid invoices past their due date read "overdue". */
export function shownStatus({ status, dueDate, grandTotal, amountPaid }: StatusInput, today = new Date().toISOString().slice(0, 10)) {
  return (status === "issued" || status === "partially_paid") && amountPaid < grandTotal && dueDate < today ? "overdue" : status;
}
