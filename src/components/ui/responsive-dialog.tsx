"use client";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import {
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type TouchEvent,
  type CSSProperties,
} from "react";
import { IconButton } from "./icon-button";

const subscribe = (notify: () => void) => {
  const media = window.matchMedia("(max-width: 639px)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const getMobileSnapshot = () => window.matchMedia("(max-width: 639px)").matches;
const getServerSnapshot = () => false;
interface ResponsiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  contentClassName?: string;
  contentStyle?: CSSProperties;
}
export function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  contentClassName = "",
  contentStyle,
}: ResponsiveDialogProps) {
  const mobile = useSyncExternalStore(
    subscribe,
    getMobileSnapshot,
    getServerSnapshot,
  );
  const touchStart = useRef(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStart.current = event.touches[0]?.clientY ?? 0;
  }
  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const touchEnd = event.changedTouches[0]?.clientY ?? touchStart.current;
    if (mobile && touchEnd - touchStart.current > 80) onOpenChange(false);
  }
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="bg-scrim fixed inset-0 z-40 overscroll-contain" />
        <DialogPrimitive.Content
          onOpenAutoFocus={() => {
            returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = returnFocusRef.current;
            requestAnimationFrame(() => {
              if (target?.isConnected) target.focus();
            });
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          style={contentStyle}
          className={`flowt-dialog border-line bg-surface shadow-popover fixed z-50 border focus:outline-none ${mobile ? "flowt-dialog--mobile rounded-t-panel inset-x-0 bottom-0 w-full max-h-dvh overflow-y-auto p-5 safe-bottom-padding" : "flowt-dialog--desktop rounded-panel top-1/2 left-1/2 max-h-dvh -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-6"} ${contentClassName}`}
        >
          {mobile && (
            <div
              aria-hidden="true"
              className="rounded-pill bg-line mx-auto mb-4 h-1 w-10"
            />
          )}
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="text-h2 font-h2 text-ink">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-body-sm text-muted mt-2">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Tutup dialog" className="-mt-1">
                <X className="size-icon-md" aria-hidden="true" />
              </IconButton>
            </DialogPrimitive.Close>
          </div>
          <div>{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
