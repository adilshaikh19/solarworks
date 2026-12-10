import { ParticularsList } from "./particulars-list";
import { ScopeMatrix } from "./scope-matrix";
import type { EditorProps } from "./types";
import { Card, FIELD, LABEL } from "./ui";

const WARRANTIES = [
  ["module", "Solar Module Warranty"],
  ["inverter", "Inverter Warranty"],
  ["system", "System Workmanship Warranty"],
] as const;

export function QuotationTab(props: EditorProps) {
  const { draft, setConfig } = props;
  const { warranty, included, notIncluded } = draft.config;
  return (
    <div className="flex flex-col gap-4">
      <Card title="Product & Performance Warranties">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {WARRANTIES.map(([key, label]) => (
            <label key={key} className="space-y-1.5">
              <span className={LABEL}>{label}</span>
              <input
                value={warranty[key]}
                onChange={(e) => setConfig({ warranty: { ...warranty, [key]: e.target.value } })}
                className={`${FIELD} w-full p-2.5 text-[12px]`}
              />
            </label>
          ))}
        </div>
      </Card>
      <ScopeMatrix {...props} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ParticularsList title="Particulars Included" mark="✓" items={included} onChange={(v) => setConfig({ included: v })} />
        <ParticularsList title="Particulars Not Included" mark="✗" items={notIncluded} onChange={(v) => setConfig({ notIncluded: v })} />
      </div>
    </div>
  );
}
