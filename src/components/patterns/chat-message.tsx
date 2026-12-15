import type { ReactNode } from "react";

export function ChatMessage({ role, className, children, as = "li" }: { role: "user" | "assistant"; className: string; children: ReactNode; as?: "li" | "div" }) {
  const Element = as;
  return <Element data-chat-role={role} className={className}>{children}</Element>;
}
