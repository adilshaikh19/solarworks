export type Item = {
  id: string; sku: string; name: string; category: string; unit: string; currentStock: number; reorderLevel: number;
  location: string | null; vendor: string | null; costPrice: number; sellingPrice: number; status: string;
};

export type Movement = {
  id: string; type: string; quantity: number; previousStock: number; newStock: number; reason: string | null; createdAt: string;
};

export type InventorySummary = { items: number; low: number; out: number; value: number };
