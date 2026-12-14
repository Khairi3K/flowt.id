import type { ReactNode } from "react";

export function ChatMessage({ role, className, children }: { role: "user" | "assistant"; className: string; children: ReactNode }) {
  return <li data-chat-role={role} className={className}>{children}</li>;
}
