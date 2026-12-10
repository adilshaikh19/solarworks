"use client";

import { Printer } from "lucide-react";

export function PrintButton({ pages, label }: { pages?: number; label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="flex cursor-pointer items-center gap-1.5 rounded bg-[#ff7a59] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#ff8f73]"
    >
      <Printer className="h-3.5 w-3.5" /> {label ?? `Print / Save as PDF (${pages} Pages)`}
    </button>
  );
}
