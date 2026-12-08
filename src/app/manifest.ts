import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flowt — Keuangan lebih tertata",
    short_name: "Flowt",
    description: "Kelola keuangan harianmu.",
    start_url: "/",
    display: "standalone",
    background_color: "rgb(245 245 245)",
    theme_color: "rgb(0 88 224)",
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
