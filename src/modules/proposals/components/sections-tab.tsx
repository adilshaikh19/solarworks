import { CheckSquare, Eye, EyeOff, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTION_LIST } from "./section-list";
import type { EditorProps } from "./types";

export function SectionsTab({ draft, setConfig }: EditorProps) {
  const { sections } = draft.config;
  const active = SECTION_LIST.filter((s) => s.mandatory || sections[s.key] !== false).length;

  return (
    <div className="flex flex-col gap-4 text-[12px]">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-wider text-slate-800">
            <Layers className="h-4 w-4 text-emerald-600" /> Section Visibility & Proposal Page Architecture
          </h2>
          <p className="mt-1 text-slate-500">Toggle which pages to include or omit in your proposal.</p>
        </div>
        <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-bold text-emerald-800">{active} Active Pages</span>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        {SECTION_LIST.map((s) => {
          const visible = s.mandatory || sections[s.key] !== false;
          const Icon = s.mandatory ? Eye : visible ? CheckSquare : EyeOff;
          const tone = s.mandatory
            ? "border-slate-200 bg-slate-50/80"
            : visible
              ? "border-emerald-200 bg-emerald-50/40"
              : "border-slate-200 bg-slate-50/50 opacity-60 hover:opacity-100";
          return (
            <button
              key={s.key}
              type="button"
              disabled={s.mandatory}
              aria-pressed={visible}
              onClick={() => setConfig({ sections: { ...sections, [s.key]: !visible } })}
              className={cn("flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all", tone)}
            >
              <span>
                <span className="font-bold text-slate-900">{s.title}</span>
                {s.mandatory && <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-600">Mandatory</span>}
                <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">{s.desc}</span>
              </span>
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", visible && !s.mandatory ? "text-emerald-600" : "text-slate-400")} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
