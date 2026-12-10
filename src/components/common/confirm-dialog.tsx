"use client";

import { ERPButton } from "@/components/common/erp-button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
};

/** Accessible confirmation dialog replacing native window.confirm(). */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-[16px] font-semibold text-slate-900">{title}</DialogTitle>
          <DialogDescription className="text-[13px] text-slate-600">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2 gap-2 sm:gap-2">
          <ERPButton variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </ERPButton>
          <ERPButton variant={variant} loading={loading} onClick={() => void onConfirm()}>
            {confirmLabel}
          </ERPButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
