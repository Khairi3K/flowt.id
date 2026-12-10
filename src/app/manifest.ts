import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flowt — Keuangan lebih tertata",
    short_name: "Flowt",
    description: "Kelola keuangan harianmu.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2f6f5",
    theme_color: "#064e39",
    icons: [
      {
        src: "/icons/flowt-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      { src: "/icons/flowt-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/flowt-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/flowt-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
