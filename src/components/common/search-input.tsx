import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  wrapperClassName?: string;
};

/** Compact search box used in every list toolbar. */
export function SearchInput({ value, onChange, className, wrapperClassName, placeholder = "Search...", ...props }: Props) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-7 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 sm:w-[240px] sm:text-[12px]",
          "focus:border-[#007aff] focus:outline-none focus:ring-1 focus:ring-[#007aff]/20",
          className,
        )}
        {...props}
      />
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
