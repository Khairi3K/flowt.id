import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flowt — Keuangan lebih tertata",
    short_name: "Flowt",
    description: "Kelola keuangan harianmu.",
    start_url: "/",
    display: "standalone",
    background_color: "rgb(250 248 242)",
    theme_color: "rgb(23 92 51)",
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
