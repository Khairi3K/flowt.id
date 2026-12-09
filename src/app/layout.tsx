import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const sans = IBM_Plex_Sans({
  variable: "--font-flowt",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const mono = IBM_Plex_Mono({
  variable: "--font-flowt-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});
export const metadata: Metadata = {
  title: { default: "Flowt — Keuangan lebih tertata", template: "%s | Flowt" },
  description: "Kelola akun dan transaksi keuangan harian dengan Flowt.",
  manifest: "/manifest.webmanifest",
  applicationName: "Flowt",
};
export const viewport: Viewport = {
  themeColor: "rgb(18 107 73)",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
