import type { ReactNode } from "react";
import type { Metadata } from "next";
import { BusinessShell } from "@/features/business/components/business-shell";

export const metadata: Metadata = {
  title: { default: "Flowt for Business", template: "%s · Flowt for Business" },
};

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return <BusinessShell>{children}</BusinessShell>;
}
