"use client";

import { Check } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string };
export type FilterConfig = { name: string; label: string; options: FilterOption[] };

export const parseCsv = (raw?: string) => (raw ? raw.split(",").filter(Boolean) : []);

export function toggleCsv(raw: string | undefined, value: string): string {
  const list = parseCsv(raw);
  const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  return next.join(",");
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterConfig[];
  values: Record<string, string>;
  onFilter: (name: string, value: string) => void;
  onClear: () => void;
};

/** Mobile bottom-sheet with multi-select filter pills. */
export function FilterSheet({ open, onOpenChange, filters, values, onFilter, onClear }: Props) {
  const activeCount = filters.reduce((sum, f) => sum + parseCsv(values[f.name]).length, 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[82dvh] rounded-t-2xl px-5 pb-6 pt-5">
        <SheetHeader className="p-0 text-left">
          <SheetTitle className="text-[15px] font-semibold text-slate-900">
            Filters {activeCount > 0 ? `(${activeCount})` : ""}
          </SheetTitle>
        </SheetHeader>
        <div className="mt-4 max-h-[54dvh] space-y-4 overflow-y-auto pr-1">
          {filters.map((f) => {
            const selected = parseCsv(values[f.name]);
            return (
              <div key={f.name} className="space-y-2">
                <p className="text-[12px] font-semibold text-slate-700">{f.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {f.options.map((opt) => {
                    const active = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onFilter(f.name, toggleCsv(values[f.name], opt.value))}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors",
                          active ? "border-[#007aff] bg-blue-50 text-[#007aff]" : "border-slate-200 bg-white text-slate-600",
                        )}
                      >
                        {active && <Check className="h-3 w-3" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <SheetFooter className="mt-5 flex-row gap-2 p-0">
          <ERPButton
            variant="outline"
            className="flex-1"
            disabled={activeCount === 0}
            onClick={() => {
              onClear();
              onOpenChange(false);
            }}
          >
            Reset
          </ERPButton>
          <ERPButton className="flex-1" onClick={() => onOpenChange(false)}>
            Done
          </ERPButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
