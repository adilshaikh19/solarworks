"use client";

import { Plus, Trash2 } from "lucide-react";
import { ERPSelect } from "@/components/common/erp-select";
import { useResource } from "@/lib/use-resource";
import type { ProposalConfig } from "../validators";
import type { EditorProps } from "./types";
import { Card, FIELD, SMALL_BUTTON } from "./ui";

type Item = ProposalConfig["bomItems"][number];
const UNITS = ["NOS", "MTR", "SET", "PCS", "KG", "BOX", "ROLL", "kW", "Watt"];
const COLUMNS: { key: keyof Item; label: string; placeholder: string; width: string }[] = [
  { key: "itemDescription", label: "Item Description", placeholder: "Item description", width: "min-w-[170px]" },
  { key: "capacity", label: "Capacity (kW/W)", placeholder: "e.g. 625 Watt", width: "min-w-[110px]" },
  { key: "specifications", label: "Specifications", placeholder: "Specifications", width: "min-w-[120px]" },
  { key: "make", label: "Make", placeholder: "Make", width: "min-w-[100px]" },
  { key: "warranty", label: "Warranty", placeholder: "e.g. 10 Years", width: "min-w-[110px]" },
  { key: "unit", label: "Unit", placeholder: "", width: "w-20" },
  { key: "qty", label: "Qty", placeholder: "e.g. 1 or As per design", width: "min-w-[100px]" },
];
const BLANK: Item = {
  itemDescription: "", specifications: "", make: "", warranty: "", capacity: "", unit: "NOS", qty: 1, purchasePrice: 0, gstRate: 18,
};

type Stock = { id: string; name: string; sku: string; unit: string; costPrice: number; description: string | null };

export function BomTab({ draft, setConfig }: EditorProps) {
  const items = draft.config.bomItems;
  const stock = useResource<{ items: Stock[] }>("/api/inventory?status=active&pageSize=100");
  const catalog = stock.data?.items ?? [];
  /** Adds a row from the catalog; the unit falls back to NOS when the catalog unit is not in the proposal list. */
  const addFromStock = (id: string) => {
    const s = catalog.find((x) => x.id === id);
    if (!s) return;
    const unit = UNITS.find((u) => u.toLowerCase() === s.unit.toLowerCase()) ?? "NOS";
    setConfig({ bomItems: [...items, { ...BLANK, itemDescription: s.name, specifications: s.description ?? "", unit, purchasePrice: s.costPrice }] });
  };
  const change = (index: number, key: keyof Item, value: string) =>
    setConfig({ bomItems: items.map((item, i) => (i === index ? { ...item, [key]: value } : item)) });

  return (
    <Card
      title="Bill of Materials (BOM) & Costing"
      action={
        <div className="flex items-center gap-2">
          {catalog.length > 0 && <div className="w-[240px]"><ERPSelect searchable value="" onChange={addFromStock} placeholder="Add from inventory…" options={catalog.map((s) => ({ value: s.id, label: `${s.name} (${s.sku})` }))} /></div>}
        <button type="button" className={SMALL_BUTTON} onClick={() => setConfig({ bomItems: [...items, BLANK] })}>
          <Plus className="h-3.5 w-3.5" /> Add Custom Row
        </button>
        </div>
      }
    >
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th className="w-8 px-3 py-2.5 text-center">#</th>
              {COLUMNS.map((c) => (
                <th key={c.key} className={`px-3 py-2.5 ${c.width}`}>{c.label}</th>
              ))}
              <th className="w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 2} className="py-6 text-center text-slate-400">
                  No items in BOM. Click “Add Custom Row”.
                </td>
              </tr>
            )}
            {items.map((item, index) => (
              <tr key={index} className="hover:bg-slate-50/70">
                <td className="px-3 py-1.5 text-center text-slate-400">{index + 1}</td>
                {COLUMNS.map((c) => (
                  <td key={c.key} className="px-3 py-1.5">
                    {c.key === "unit" ? (
                      <select value={item.unit} onChange={(e) => change(index, "unit", e.target.value)} className={`${FIELD} w-full p-1.5`}>
                        {UNITS.map((u) => <option key={u}>{u}</option>)}
                      </select>
                    ) : (
                      <input
                        aria-label={c.label}
                        value={item[c.key]}
                        placeholder={c.placeholder}
                        onChange={(e) => change(index, c.key, e.target.value)}
                        className={`${FIELD} w-full p-1.5`}
                      />
                    )}
                  </td>
                ))}
                <td className="px-3 py-1.5 text-right">
                  <button type="button" aria-label="Delete item" onClick={() => setConfig({ bomItems: items.filter((_, i) => i !== index) })}>
                    <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
