"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/core/auth/client";
import { getRoleLabel } from "@/lib/roles-ui";
import { getInitials } from "@/lib/utils";
import { ChangePasswordDialog } from "@/modules/auth/components/change-password-dialog";

export type SessionUser = { name: string; email: string; role: string };

export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [cpOpen, setCpOpen] = useState(false);

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          id="profile-dropdown"
          className="ml-0.5 flex cursor-pointer items-center rounded-full p-0.5 outline-none transition-all hover:ring-2 hover:ring-slate-200"
        >
          <Avatar className="h-7 w-7 border border-slate-200">
            <AvatarFallback className="bg-slate-900 text-[10px] font-extrabold text-white">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-2xl">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-3 py-2 font-normal">
              <p className="text-sm font-bold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <Badge variant="secondary" className="mt-1.5 bg-slate-100 text-[9px] font-bold uppercase tracking-wider text-slate-700">
                {getRoleLabel(user.role)}
              </Badge>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setCpOpen(true)}
            className="cursor-pointer gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Change Password
          </DropdownMenuItem>
          <DropdownMenuItem
            id="sign-out-btn"
            onClick={signOut}
            className="cursor-pointer gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangePasswordDialog open={cpOpen} onOpenChange={setCpOpen} />
    </>
  );
}
