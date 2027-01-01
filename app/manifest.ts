import type { MetadataRoute } from "next";

/** What a phone needs to put the site on its home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Dugout",
    short_name: "Dugout",
    description: "Five-a-side results, ratings and season standings.",
    start_url: "/",
    display: "standalone",
    background_color: "#070b12",
    theme_color: "#050b1a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-mask.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
