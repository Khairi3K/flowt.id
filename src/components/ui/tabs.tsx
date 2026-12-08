"use client";
import * as RadixTabs from "@radix-ui/react-tabs";
import type { ComponentProps, KeyboardEvent } from "react";

export const Tabs = RadixTabs.Root;
export function TabsList({
  variant = "underline",
  className = "",
  ...props
}: ComponentProps<typeof RadixTabs.List> & {
  variant?: "segmented" | "underline";
}) {
  const style =
    variant === "segmented"
      ? "rounded-pill bg-primary p-1"
      : "border-b border-line";
  return (
    <RadixTabs.List
      className={`inline-flex max-w-full items-center ${style} ${className}`}
      {...props}
    />
  );
}
export function TabsTrigger({
  variant = "underline",
  className = "",
  onKeyDown,
  ...props
}: ComponentProps<typeof RadixTabs.Trigger> & {
  variant?: "segmented" | "underline";
}) {
  const style =
    variant === "segmented"
      ? "min-h-control-sm shrink-0 rounded-pill px-4 text-on-primary data-[state=active]:bg-surface data-[state=active]:text-primary"
      : "min-h-control-sm min-w-0 flex-1 border-b-2 border-transparent px-2 text-center text-body-sm text-muted data-[state=active]:border-primary data-[state=active]:text-primary sm:px-4";
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const tabs = Array.from(
      event.currentTarget
        .closest('[role="tablist"]')
        ?.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])') ?? [],
    );
    if (tabs.length < 2) return;
    const index = tabs.indexOf(event.currentTarget);
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
    if (nextIndex >= 0) {
      event.preventDefault();
      tabs[nextIndex]?.focus();
      tabs[nextIndex]?.click();
    }
  }
  return (
    <RadixTabs.Trigger
      className={`font-title duration-fast focus-visible:ring-focus transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${style} ${className}`}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
}
export function TabsContent({
  className = "",
  ...props
}: ComponentProps<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={`focus-visible:outline-focus pt-4 focus-visible:outline-2 ${className}`}
      {...props}
    />
  );
}
