"use client";

import { Crown, Mail, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/common/status-badge";
import { getRoleBadgeColor, getRoleLabel } from "@/lib/roles-ui";
import { cn, getInitials } from "@/lib/utils";
import type { UserRow } from "../types";

/** Touch-friendly mobile card for team members. */
export function UserMobileCard({ user, canManage, onEdit }: { user: UserRow; canManage: boolean; onEdit: () => void }) {
  return (
    <div
      onClick={() => canManage && onEdit()}
      className={cn("rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs", canManage && "cursor-pointer active:bg-slate-50")}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar className="h-9 w-9 shrink-0 border border-slate-200">
            <AvatarFallback className="bg-slate-100 text-[11px] font-bold text-slate-800">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-[13.5px] font-semibold text-slate-900">{user.name}</p>
              {user.isSuperAdmin && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  <Crown className="h-2.5 w-2.5" /> Super Admin
                </span>
              )}
            </div>
            <p className="flex items-center gap-1 truncate text-[11.5px] text-slate-500">
              <Mail className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{user.email}</span>
            </p>
          </div>
        </div>
        <StatusBadge status={user.isActive ? "active" : "inactive"} />
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11.5px]">
        <span className="flex items-center gap-1 text-slate-500">
          <Phone className="h-3 w-3 text-slate-400" />
          {user.phone || "No phone"}
        </span>
        <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", getRoleBadgeColor(user.role))}>
          {getRoleLabel(user.role)}
        </span>
      </div>
    </div>
  );
}
