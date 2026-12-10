import type { BuiltinRole } from "@/core/rbac/roles";
import { humanize } from "./format";

const LABELS: Record<BuiltinRole, string> = {
  admin: "Admin",
  sales_manager: "Sales Manager",
  sales_executive: "Sales Executive",
  engineer: "Engineer",
  installer: "Installer",
  supervisor: "Supervisor",
  customer: "Customer",
};

const BADGE_COLORS: Record<BuiltinRole, string> = {
  admin: "bg-purple-100 text-purple-700",
  sales_manager: "bg-blue-100 text-blue-700",
  sales_executive: "bg-cyan-100 text-cyan-700",
  engineer: "bg-amber-100 text-amber-700",
  installer: "bg-green-100 text-green-700",
  supervisor: "bg-orange-100 text-orange-700",
  customer: "bg-gray-100 text-gray-700",
};

export const getRoleLabel = (role: string) => LABELS[role as BuiltinRole] ?? humanize(role);
export const getRoleBadgeColor = (role: string) => BADGE_COLORS[role as BuiltinRole] ?? "bg-slate-100 text-slate-700";
