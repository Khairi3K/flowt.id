import type { ReactNode } from "react";
export default function FocusLayout({ children }: { children: ReactNode }) {
  return <div className="focus-shell">{children}</div>;
}
