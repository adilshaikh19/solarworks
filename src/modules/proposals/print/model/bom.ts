import type { ProposalConfig } from "../../validators";

const MAX_TABLE_HEIGHT = 820;
const HEADER_HEIGHT = 38;

type Row = { sno: string; item: string; capacity: string; make: string; spec: string; qty: string | number; unit: string; warranty: string; imageUrl: string };

const rowHeight = (r: Row) => {
  const spec = Math.max(1, Math.ceil(r.spec.length / 28), (r.spec.match(/\n/g) || []).length + 1);
  const name = Math.max(1, Math.ceil(r.item.length / 20));
  const make = Math.max(1, Math.ceil(r.make.length / 14));
  return 44 + Math.max(spec - 1, name - 1, make - 1) * 16 + 4;
};

/** BOM rows, split into pages by estimated height so a table never runs into the footer. */
export function bomPages(items: ProposalConfig["bomItems"]) {
  const bomItemList: Row[] = items.map((b, i) => ({
    sno: String(i + 1).padStart(2, "0"),
    item: b.itemDescription,
    capacity: b.capacity || "-",
    make: b.make || "-",
    spec: b.specifications || "-",
    qty: b.qty === "" ? "-" : b.qty,
    unit: b.unit || "-",
    warranty: b.warranty || "-",
    imageUrl: "",
  }));

  const dynamicBomChunks: Row[][] = [];
  let chunk: Row[] = [];
  let height = HEADER_HEIGHT;
  for (const row of bomItemList) {
    const h = rowHeight(row);
    if (chunk.length > 0 && height + h > MAX_TABLE_HEIGHT) {
      dynamicBomChunks.push(chunk);
      chunk = [];
      height = HEADER_HEIGHT;
    }
    chunk.push(row);
    height += h;
  }
  dynamicBomChunks.push(chunk);
  return { bomItemList, dynamicBomChunks };
}
