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
import type { ParentCategory } from "@/features/parent-categories/parent-categories.types";

interface DeleteParentCategoryModalProps {
  open: boolean;
  parentCategory: ParentCategory | null;
  isDeleting: boolean;
  errorMessage?: string;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteParentCategoryModal({
  open,
  parentCategory,
  isDeleting,
  errorMessage,
  onClose,
  onConfirm,
}: DeleteParentCategoryModalProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-slate-900">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Delete Parent Category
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
            <p>
              Are you sure you want to delete the parent category{" "}
              <span className="font-semibold text-slate-900">
                {parentCategory?.name}
              </span>
              ?
            </p>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
              Any child categories assigned to this parent will be released and
              become available for reassignment.
            </div>
            {errorMessage && (
              <p className="text-sm text-red-600">{errorMessage}</p>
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
              onClick={() => parentCategory && onConfirm(parentCategory._id)}
              disabled={isDeleting}
              className="h-10 min-w-[100px] rounded-lg bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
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
