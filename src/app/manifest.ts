import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Developer Portfolio",
    short_name: "Portfolio",
    description:
      "Personal developer portfolio — projects, experience, technical writing and contact information.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090c",
    theme_color: "#6366f1",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
