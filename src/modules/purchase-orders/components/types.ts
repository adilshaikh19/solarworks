export type PoLine = {
  itemId: string; description: string; unit: string; quantity: number; receivedQty: number; unitPrice: number; taxPercent: number; lineTotal: number;
};

export type PoRow = {
  id: string; number: string; vendorId: string; vendorName: string | null; projectId: string | null; status: string;
  expectedDate: string | null; items: PoLine[]; subTotal: number; taxTotal: number; shipping: number; grandTotal: number;
  notes: string | null; createdAt: string; updatedAt: string;
};
