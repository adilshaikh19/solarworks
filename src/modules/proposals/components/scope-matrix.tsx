import { Plus, Trash2 } from "lucide-react";
import type { ProposalConfig } from "../validators";
import type { EditorProps } from "./types";
import { Card, FIELD, SMALL_BUTTON } from "./ui";

type Row = ProposalConfig["scopeMatrix"][number];

export function ScopeMatrix({ draft, setConfig }: EditorProps) {
  const rows = draft.config.scopeMatrix;
  const change = (index: number, patch: Partial<Row>) =>
    setConfig({ scopeMatrix: rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) });
  const add = () => setConfig({ scopeMatrix: [...rows, { item: "", contractor: true, client: false, note: "" }] });

  return (
    <Card
      title="Scope Matrix (Contractor vs Client)"
      action={
        <button type="button" className={SMALL_BUTTON} onClick={add}>
          <Plus className="h-3.5 w-3.5" /> Add Scope Item
        </button>
      }
    >
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
              <th className="min-w-[200px] px-3 py-2.5">Scope Description</th>
              <th className="w-24 px-3 py-2.5 text-center">Our Scope</th>
              <th className="w-24 px-3 py-2.5 text-center">Client Scope</th>
              <th className="min-w-[160px] px-3 py-2.5">Remarks / Notes</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">No scope items added.</td>
              </tr>
            )}
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="px-3 py-1.5">
                  <input aria-label="Scope item" value={row.item} onChange={(e) => change(index, { item: e.target.value })} className={`${FIELD} w-full p-1.5`} />
                </td>
                {(["contractor", "client"] as const).map((key) => (
                  <td key={key} className="px-3 py-1.5 text-center">
                    <input type="checkbox" aria-label={key} checked={row[key]} onChange={(e) => change(index, { [key]: e.target.checked })} className="h-4 w-4 accent-[#ff7a59]" />
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  <input aria-label="Remarks" value={row.note} onChange={(e) => change(index, { note: e.target.value })} className={`${FIELD} w-full p-1.5`} />
                </td>
                <td className="px-3 py-1.5 text-right">
                  <button type="button" aria-label="Delete scope item" onClick={() => setConfig({ scopeMatrix: rows.filter((_, i) => i !== index) })}>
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
