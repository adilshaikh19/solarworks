import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type Props = { className?: string; textClassName?: string; showName?: boolean };

/** App logo rendered from `/public/logo.webp`. */
export function BrandMark({ className, textClassName, showName = true }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/logo.webp"
        alt={siteConfig.name}
        width={32}
        height={32}
        className="h-8 w-8 shrink-0 rounded-lg object-cover shadow-xs"
        priority
      />
      {showName && (
        <span className={cn("text-[15px] font-bold tracking-tight text-white", textClassName)}>{siteConfig.name}</span>
      )}
    </span>
  );
}
