import type { ReactNode } from "react";
import { BusinessShell } from "@/features/business/components/business-shell";

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return <BusinessShell>{children}</BusinessShell>;
}
