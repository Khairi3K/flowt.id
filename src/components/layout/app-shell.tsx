import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { SideNav } from "./side-nav";
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SideNav />
      <main className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:ml-64 lg:pb-0">
        {children}
      </main>
      <BottomNav />
    </>
  );
}
