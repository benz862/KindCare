import type { MetadataRoute } from "next";

import { brand } from "@/lib/copy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.tagline,
    start_url: "/home",
    display: "standalone",
    icons: [
      {
        src: "/api/brand/icon/192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/api/brand/icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    background_color: "#f8fbfa",
    theme_color: "#0b4a86",
    lang: "en",
  };
}
