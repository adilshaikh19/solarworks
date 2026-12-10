export type PoLine = {
  itemId: string;
  description: string;
  unit: string;
  quantity: number;
  receivedQty: number;
  unitPrice: number;
  taxPercent: number;
  /** quantity * unitPrice + tax */
  lineTotal: number;
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Line totals and the PO totals, always computed on the server. */
export function poTotals(lines: Pick<PoLine, "quantity" | "unitPrice" | "taxPercent">[], shipping = 0) {
  let subTotal = 0;
  let taxTotal = 0;
  const lineTotals = lines.map((l) => {
    const net = l.quantity * l.unitPrice;
    const tax = (net * l.taxPercent) / 100;
    subTotal += net;
    taxTotal += tax;
    return round2(net + tax);
  });
  return { lineTotals, subTotal: round2(subTotal), taxTotal: round2(taxTotal), grandTotal: round2(subTotal + taxTotal + shipping) };
}

/** Status after receiving: nothing / some / all lines fully received. */
export function statusAfterReceipt(lines: Pick<PoLine, "quantity" | "receivedQty">[]) {
  if (lines.every((l) => l.receivedQty >= l.quantity)) return "received" as const;
  return lines.some((l) => l.receivedQty > 0) ? ("partially_received" as const) : ("issued" as const);
}
