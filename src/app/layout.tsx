import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-flowt",
  subsets: ["latin"],
  display: "swap",
});
export const metadata: Metadata = {
  title: { default: "Flowt — Keuangan lebih tertata", template: "%s | Flowt" },
  description: "Kelola akun dan transaksi keuangan harian dengan Flowt.",
  manifest: "/manifest.webmanifest",
  applicationName: "Flowt",
};
export const viewport: Viewport = {
  themeColor: "rgb(0 88 224)",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
