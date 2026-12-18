import { BUY_URL, SELF_HOST_URL } from "@/core/buy-links";
import { ERPButton } from "@/components/common/erp-button";
import { Github, ShoppingCart } from "lucide-react";

/** The two ways to continue: buy the hosted service or run it yourself. */
export function LicenseLinks({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={BUY_URL} target="_blank" rel="noreferrer"><ERPButton size={size} icon={ShoppingCart}>Buy now</ERPButton></a>
      <a href={SELF_HOST_URL} target="_blank" rel="noreferrer"><ERPButton size={size} variant="secondary" icon={Github}>Self-host</ERPButton></a>
    </div>
  );
}
