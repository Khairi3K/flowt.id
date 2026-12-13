"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headset, Settings } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export function BrandTopbar() {
  const pathname = usePathname();
  if (pathname === "/home" || pathname === "/") return null;
  return <header className="brand-topbar"><Link href="/home" className="inline-flex min-h-11 items-center" aria-label="Flowt, ke beranda"><Logo variant="horizontal" tone="light" className="h-7 w-[82px]" alt="" /></Link><nav aria-label="Bantuan dan pengaturan" className="flex gap-1"><Link href="/help" aria-label="Hubungi bantuan" title="Bantuan" className="brand-topbar__action"><Headset size={20}/></Link><Link href="/settings" aria-label="Pengaturan" title="Pengaturan" className="brand-topbar__action"><Settings size={20}/></Link></nav></header>;
}
