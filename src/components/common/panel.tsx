import type { LucideIcon } from "lucide-react";

/** The white bordered panel with an icon + title used all over the invoice screens. */
export function Panel({ icon: Icon, title, aside, children, className = "" }: { icon: LucideIcon; title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white p-5 shadow-xs ${className}`}>
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#007aff]" />
          <h2 className="text-[14px] font-semibold text-slate-800">{title}</h2>
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}
