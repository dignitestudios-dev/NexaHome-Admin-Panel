"use client";

import {
  Dialog,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, X } from "lucide-react";
import type { User } from "@/features/users/users.types";

interface DeleteUserModalProps {
  open: boolean;
  user: User | null;
  isDeleting: boolean;
  errorMessage?: string;
  onClose: () => void;
  onConfirm: (userId: string) => void;
}

function getRoleLabel(role?: string) {
  if (role === "service-provider" || role === "expert") return "Service Provider";
  if (role === "partner") return "Partner";
  return "Homeowner";
}

export function DeleteUserModal({
  open,
  user,
  isDeleting,
  errorMessage,
  onClose,
  onConfirm,
}: DeleteUserModalProps) {
  const displayName = user?.companyName?.trim() || user?.name?.trim() || user?.email;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isDeleting && onClose()}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-slate-900">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Delete {getRoleLabel(user?.role)}
              </DialogTitle>
            </DialogHeader>
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-3 px-6 py-5 text-slate-600">
            <p className="text-sm leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">{displayName}</span>
              {user?.email && displayName !== user.email ? (
                <span className="text-slate-500"> ({user.email})</span>
              ) : null}
              ?
            </p>
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              This action is permanent and cannot be undone. All associated account access will be removed.
            </div>
            {errorMessage && (
              <p className="text-sm font-medium text-red-600">{errorMessage}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isDeleting}
              className="h-10 min-w-[100px] rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => user && onConfirm(user._id)}
              disabled={isDeleting}
              className="h-10 min-w-[110px] rounded-lg bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
            >
              {isDeleting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </span>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
