import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-[#007aff] hover:bg-[#0069dc] text-white font-medium shadow-xs border border-transparent",
  secondary: "bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium border border-slate-200 shadow-xs",
  outline: "bg-white hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 shadow-xs",
  danger: "bg-red-50 hover:bg-red-100 text-red-600 font-medium border border-red-200 shadow-xs",
  ghost: "bg-transparent hover:bg-slate-100 text-slate-700 font-medium border border-transparent",
} as const;

const SIZES = {
  sm: "px-2.5 py-1 text-[12px] rounded-md gap-1",
  md: "px-3.5 py-1.5 text-[13px] rounded-md gap-1.5",
  lg: "px-4 py-2 text-[14px] rounded-md gap-2",
} as const;

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  loading?: boolean;
  icon?: LucideIcon;
  children?: React.ReactNode;
};

/** The app's standard button. Every page uses this so the look stays consistent. */
export function ERPButton({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  children,
  className,
  disabled,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex select-none items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4 shrink-0 stroke-[2.2]" />
      ) : null}
      {children && <span>{children}</span>}
    </button>
  );
}
