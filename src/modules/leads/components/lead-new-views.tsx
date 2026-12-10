"use client";

import { Edit2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { LeadRow } from "./lead-config";
import { LeadForm } from "./lead-form";

type DrawerProps = {
  lead?: LeadRow | null;
  onClose: () => void;
  onSaved: () => void;
};

/** Shared 95dvh bottom drawer for Create and Edit Lead, with custom unsaved-changes guard. */
export function LeadDrawer({ lead, onClose, onSaved }: DrawerProps) {
  const [dirty, setDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const isEdit = Boolean(lead);
  const Icon = isEdit ? Edit2 : UserPlus;

  const requestClose = () => {
    if (dirty) setPendingAction(() => onClose);
    else onClose();
  };

  useEffect(() => {
    if (!dirty) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const isReload = e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r");
      if (!isReload) return;
      e.preventDefault();
      setPendingAction(() => () => window.location.reload());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dirty]);

  return (
    <>
      <Sheet open onOpenChange={(open) => !open && requestClose()}>
        <SheetContent
          side="bottom"
          className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]"
        >
          <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
            <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-[#007aff]">
                <Icon className="h-4 w-4" />
              </span>
              <span>{isEdit ? `Edit ${lead!.name}` : "Create New Lead"}</span>
            </SheetTitle>
          </SheetHeader>
          <LeadForm
            lead={lead}
            onDirtyChange={setDirty}
            onCancel={requestClose}
            onSaved={() => {
              setDirty(false);
              onSaved();
            }}
          />
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title="Unsaved changes"
        description="You have unsaved details in this lead form. Are you sure you want to discard your changes?"
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="danger"
        onConfirm={() => {
          const act = pendingAction;
          setPendingAction(null);
          setDirty(false);
          act?.();
        }}
      />
    </>
  );
}

/** Route wrapper for `/dashboard/leads/new` (intercepted modal and direct page refresh). */
export function LeadNewDrawer({ direct = false }: { direct?: boolean }) {
  const router = useRouter();
  const closeNow = () => {
    if (direct) router.push("/dashboard/leads");
    else router.back();
  };

  return (
    <LeadDrawer
      onClose={closeNow}
      onSaved={() => {
        window.dispatchEvent(new CustomEvent("records:refresh", { detail: "leads" }));
        closeNow();
      }}
    />
  );
}
