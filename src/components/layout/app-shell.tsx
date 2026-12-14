
import { localizedText } from "@/i18n/inline";import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { SideNav } from "./side-nav";
import { ModeRouteMemory } from "./mode-route-memory";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <ModeRouteMemory />
      <a href="#main-content" className="skip-link">{localizedText("Lewati ke isi utama" )}</a>
      <SideNav />
      <div id="main-content" tabIndex={-1} className="app-shell-content">
        {children}
      </div>
      <BottomNav />
    </>
  );
}
