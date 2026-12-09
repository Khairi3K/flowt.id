import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flowt — Keuangan lebih tertata",
    short_name: "Flowt",
    description: "Kelola keuangan harianmu.",
    start_url: "/",
    display: "standalone",
    background_color: "rgb(243 246 247)",
    theme_color: "rgb(18 107 73)",
    icons: [
      {
        src: "/icons/flowt.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
