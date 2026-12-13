"use client";
import { localizedText } from "@/i18n/inline";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import type { ReactNode } from "react";
import { Button } from "./button";
interface AlertDialogProps {
  title: string;
  description: string;
  trigger: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
}
export function AlertDialog({
  title,
  description,
  trigger,
  confirmLabel = localizedText("Hapus"),
  onConfirm,
}: AlertDialogProps) {
  return (
    <AlertDialogPrimitive.Root>
      <AlertDialogPrimitive.Trigger asChild>
        {trigger}
      </AlertDialogPrimitive.Trigger>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="bg-scrim fixed inset-0 z-40" />
        <AlertDialogPrimitive.Content className="flowt-alert-dialog rounded-panel border-line bg-surface shadow-popover fixed z-50 border p-6 focus:outline-none">
          <AlertDialogPrimitive.Title className="text-h2 font-h2 text-ink">
            {title}
          </AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description className="text-body-sm text-muted mt-2">
            {description}
          </AlertDialogPrimitive.Description>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialogPrimitive.Cancel asChild>
              <Button variant="outline">{localizedText("Batal" )}</Button>
            </AlertDialogPrimitive.Cancel>
            <AlertDialogPrimitive.Action asChild>
              <Button variant="danger" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
