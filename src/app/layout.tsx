import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-flowt",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
export const metadata: Metadata = {
  title: { default: "Flowt — Keuangan lebih tertata", template: "%s | Flowt" },
  description: "Kelola akun dan transaksi keuangan harian dengan Flowt.",
  manifest: "/manifest.webmanifest",
  applicationName: "Flowt",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = {
  themeColor: "#064e39",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = (await cookies()).get("flowt-locale")?.value === "en" ? "en" : "id";
  return (
    <html lang={locale} className={sans.variable}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
