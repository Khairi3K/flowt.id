"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { rememberWorkspaceRoute } from "./brand-switch";

export function ModeRouteMemory() {
  const pathname = usePathname();
  useEffect(() => { rememberWorkspaceRoute("personal", pathname); }, [pathname]);
  return null;
}
