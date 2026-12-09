import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { SideNav } from "./side-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">Lewati ke isi utama</a>
      <SideNav />
      <div id="main-content" tabIndex={-1} className="app-shell-content">
        {children}
      </div>
      <BottomNav />
    </>
  );
}
