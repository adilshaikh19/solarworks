"use client";

import { Check, ChevronDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { STAGE_OPTIONS } from "./lead-config";

type Props = {
  currentStatus: string;
  onSelect: (status: string) => Promise<void>;
  label?: string;
  compact?: boolean;
};

/** Quick stage-switcher dropdown usable in mobile cards, desktop rows, and kanban cards. */
export function LeadStageMenu({ currentStatus, onSelect, label = "Stage", compact = false }: Props) {
  const [saving, setSaving] = useState(false);

  const pick = async (next: string) => {
    if (next === currentStatus || saving) return;
    setSaving(true);
    try {
      await onSelect(next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(e) => e.stopPropagation()}
        disabled={saving}
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50",
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-[12px]",
        )}
      >
        {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
        <span>{label}</span>
        <ChevronDown className="h-3 w-3 text-slate-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()} className="w-40">
        {STAGE_OPTIONS.map((opt) => (
          <DropdownMenuItem key={opt.value} onClick={() => void pick(opt.value)} className="justify-between text-[12px]">
            <span>{opt.label}</span>
            {opt.value === currentStatus && <Check className="h-3.5 w-3.5 text-[#007aff]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
