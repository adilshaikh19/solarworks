import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** Small pill next to the title, e.g. "12". */
  badge?: string;
  actions?: React.ReactNode;
};

/** Compact top strip of every module page: icon, title, count pill, right-side actions. */
export function PageHeader({ icon: Icon, title, subtitle, badge, actions }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-[#007aff]">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[17px] font-semibold tracking-tight text-slate-900">{title}</h1>
            {badge && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-[12px] text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
