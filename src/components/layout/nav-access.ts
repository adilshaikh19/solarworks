import { can } from "@/core/rbac/can";
import type { Role } from "@/core/rbac/roles";
import type { NavItem } from "./nav-config";

/** Whether a role may see a nav item (admin-only items, or RBAC read access to its resource). */
export function canSeeNavItem(item: NavItem, role: Role): boolean {
  if (item.adminOnly) return role === "admin";
  return !item.resource || can(role, item.resource, "read");
}

export function isNavActive(pathname: string, item: Pick<NavItem, "href" | "exact">): boolean {
  if (item.exact || item.href === "/dashboard") return pathname === item.href;
  return pathname.startsWith(item.href);
}
