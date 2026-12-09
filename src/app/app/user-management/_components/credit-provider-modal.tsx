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
import { Coins, Loader2, X } from "lucide-react";
import type { User } from "@/features/users/users.types";

export const PROVIDER_STATIC_CREDIT_AMOUNT = 1500;

interface CreditProviderModalProps {
  open: boolean;
  provider: User | null;
  isSubmitting: boolean;
  errorMessage?: string;
  onClose: () => void;
  onConfirm: (userId: string) => void;
}

export function CreditProviderModal({
  open,
  provider,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: CreditProviderModalProps) {
  const providerName =
    provider?.companyName?.trim() || provider?.name?.trim() || provider?.email;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isSubmitting && onClose()}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-slate-900">
                <Coins className="h-5 w-5 text-[#005864]" />
                Add Wallet Credits
              </DialogTitle>
            </DialogHeader>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-3 px-6 py-5 text-slate-600">
            <p className="text-sm leading-relaxed">
              Confirm adding{" "}
              <span className="font-bold text-[#005864]">
                {PROVIDER_STATIC_CREDIT_AMOUNT.toLocaleString()} credits
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-900">
                {providerName}
              </span>
              {provider?.email && providerName !== provider.email ? (
                <span className="text-slate-500"> ({provider.email})</span>
              ) : null}
              ?
            </p>
            <div className="rounded-xl border border-[#005864]/20 bg-[#F0F5F6] px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                Credit Amount (Fixed)
              </span>
              <span className="text-base font-bold text-[#005864]">
                +{PROVIDER_STATIC_CREDIT_AMOUNT.toLocaleString()} Credits
              </span>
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
              disabled={isSubmitting}
              className="h-10 min-w-[100px] rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => provider && onConfirm(provider._id)}
              disabled={isSubmitting}
              className="h-10 min-w-[130px] rounded-lg bg-[#005864] text-white hover:bg-[#00454f]"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </span>
              ) : (
                `Add ${PROVIDER_STATIC_CREDIT_AMOUNT.toLocaleString()} Credits`
              )}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
