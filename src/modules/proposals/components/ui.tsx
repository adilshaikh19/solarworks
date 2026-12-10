import { cn } from "@/lib/utils";

/** Shared building blocks of the proposal editor (same look as the original). */
export const FIELD =
  "rounded border border-slate-300 bg-white font-medium text-slate-800 focus:border-[#ff7a59] focus:outline-none";
export const LABEL = "block text-[10px] font-bold uppercase tracking-widest text-slate-500";
export const SMALL_BUTTON =
  "inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 shadow-sm hover:bg-slate-50 sm:text-[11px]";

export function Card({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col rounded-md border border-slate-200 bg-[#fcfdfd] p-4 shadow-sm sm:p-5", className)}>
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="text-[12px] font-bold uppercase tracking-wide text-slate-800 sm:text-[13px]">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

type NumberProps = { value: number; onChange: (value: number) => void; className?: string; step?: string };

export function NumberInput({ value, onChange, className, step = "any" }: NumberProps) {
  return (
    <input
      type="number"
      min={0}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cn(FIELD, "w-full p-2 text-[12px]", className)}
    />
  );
}
