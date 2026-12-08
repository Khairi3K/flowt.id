import type { ReactNode } from "react";
export default function FocusLayout({ children }: { children: ReactNode }) {
  return <main className="bg-canvas min-h-dvh">{children}</main>;
}
