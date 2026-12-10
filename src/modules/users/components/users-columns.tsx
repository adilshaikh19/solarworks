import { CircleCheck, CircleX, Crown, Edit2, Mail, Phone } from "lucide-react";
import { ERPButton } from "@/components/common/erp-button";
import type { Column } from "@/components/common/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getRoleBadgeColor, getRoleLabel } from "@/lib/roles-ui";
import { cn, formatDate, getInitials } from "@/lib/utils";
import type { UserRow } from "../types";

const PILL = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold";

export function usersColumns(canManage: boolean, onEdit: (user: UserRow) => void): Column<UserRow>[] {
  const columns: Column<UserRow>[] = [
    {
      key: "name",
      header: "User / Member",
      render: (u) => (
        <div className="flex items-center gap-3 py-1">
          <Avatar className="h-9 w-9 border border-slate-200">
            <AvatarFallback className="bg-slate-100 text-[11px] font-bold text-slate-800">{getInitials(u.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-slate-900">
              <span>{u.name}</span>
              {u.isSuperAdmin && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  <Crown className="h-2.5 w-2.5" /> Super Admin
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
              <Mail className="h-3 w-3 text-slate-400" />
              {u.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      align: "center",
      render: (u) => <span className={cn(PILL, getRoleBadgeColor(u.role))}>{getRoleLabel(u.role)}</span>,
    },
    {
      key: "isActive",
      header: "Status",
      align: "center",
      render: (u) =>
        u.isActive ? (
          <span className={cn(PILL, "border border-emerald-200 bg-emerald-50 text-emerald-700")}>
            <CircleCheck className="h-3.5 w-3.5" />
            Active
          </span>
        ) : (
          <span className={cn(PILL, "border border-slate-200 bg-slate-100 text-slate-600")}>
            <CircleX className="h-3.5 w-3.5" />
            Inactive
          </span>
        ),
    },
    {
      key: "phone",
      header: "Phone",
      render: (u) =>
        u.phone ? (
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <Phone className="h-3 w-3 text-slate-400" />
            {u.phone}
          </span>
        ) : (
          <span className="text-slate-400">--</span>
        ),
    },
    { key: "createdAt", header: "Join Date", render: (u) => <span className="font-medium text-slate-600">{formatDate(u.createdAt)}</span> },
  ];

  if (canManage) {
    columns.push({
      key: "actions",
      header: "Actions",
      align: "right",
      render: (u) => (
        <ERPButton variant="secondary" size="sm" icon={Edit2} onClick={() => onEdit(u)}>
          Edit
        </ERPButton>
      ),
    });
  }
  return columns;
}
