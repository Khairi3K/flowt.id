"use client";
import { Toaster as Sonner, toast as sonnerToast } from "sonner";
import type { CSSProperties } from "react";
export const toast = sonnerToast;
export function ToastViewport() {
  const style = {
    "--normal-bg": "var(--color-surface)",
    "--normal-text": "var(--color-ink)",
    "--normal-border": "var(--color-line)",
    "--success-bg": "var(--color-surface)",
    "--success-text": "var(--color-ink)",
    "--error-bg": "var(--color-surface)",
    "--error-text": "var(--color-ink)",
    "--info-bg": "var(--color-surface)",
    "--info-text": "var(--color-ink)",
    "--warning-bg": "var(--color-surface)",
    "--warning-text": "var(--color-ink)",
  } as CSSProperties;
  return (
    <Sonner
      position="bottom-center"
      theme="light"
      closeButton
      style={style}
      toastOptions={{
        classNames: {
          toast: "border border-line bg-surface text-ink shadow-popover",
          title: "text-body-sm font-title",
          description: "text-caption text-muted",
        },
      }}
    />
  );
}
