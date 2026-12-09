import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flowt — Keuangan lebih tertata",
    short_name: "Flowt",
    description: "Kelola keuangan harianmu.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f6f5",
    theme_color: "#08734e",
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
