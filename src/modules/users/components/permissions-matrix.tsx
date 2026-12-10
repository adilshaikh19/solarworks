"use client";

import { ACTIONS } from "@/core/rbac/roles";
import { expandGrants, PERMISSION_MODULES } from "@/core/rbac/modules";

type Props = {
  grants: string[];
  disabled?: boolean;
  onChange: (next: string[]) => void;
};

/** Reusable Module × Action (Read / Create / Update / Delete) permission matrix. */
export function PermissionsMatrix({ grants, disabled, onChange }: Props) {
  const active = expandGrants(grants);

  const toggle = (key: string) => {
    const next = new Set(active);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange([...next]);
  };

  const setAll = (on: boolean) => {
    if (!on) return onChange([]);
    const all: string[] = [];
    for (const m of PERMISSION_MODULES) for (const a of m.actions) all.push(`${m.resource}:${a}`);
    onChange(all);
  };

  return (
    <div className="space-y-2">
      {!disabled && (
        <div className="flex items-center justify-end gap-3 text-[11.5px] font-medium">
          <button type="button" onClick={() => setAll(true)} className="text-[#007aff] hover:underline">Select All</button>
          <button type="button" onClick={() => setAll(false)} className="text-slate-500 hover:underline">Clear All</button>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[460px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2">Module</th>
              {ACTIONS.map((a) => (
                <th key={a} className="w-20 px-2 py-2 text-center capitalize">{a}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PERMISSION_MODULES.map((m) => (
              <tr key={m.resource} className="hover:bg-slate-50/50">
                <td className="px-3 py-2 font-medium text-slate-800">{m.label}</td>
                {ACTIONS.map((a) => {
                  const allowed = (m.actions as readonly string[]).includes(a);
                  const key = `${m.resource}:${a}`;
                  return (
                    <td key={a} className="px-2 py-2 text-center">
                      {allowed ? (
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={active.has(key)}
                          onChange={() => toggle(key)}
                          className="h-4 w-4 rounded border-slate-300 text-[#007aff] disabled:opacity-50"
                        />
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
