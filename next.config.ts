import type { NextConfig } from "next";

/**
 * Next.js 16 configuration.
 *
 * Breaking changes handled here:
 *  - `output: "standalone"` produces a minimal server bundle for VPS deployment.
 *  - `images.domains` was removed in v16 → use `images.remotePatterns`.
 *  - Local `src` with query strings requires `images.localPatterns` (enumeration defence).
 *  - `serverRuntimeConfig` / `publicRuntimeConfig` were removed → env vars only.
 */
const nextConfig: NextConfig = {
  output: "standalone",

  reactStrictMode: true,

  poweredByHeader: false,

  images: {
    formats: ["image/avif", "image/webp"],
    // Local images with query strings (e.g. ?v=2) are only served from these paths.
    localPatterns: [{ pathname: "/uploads/**", search: "" }],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
    minimumCacheTTL: 14400,
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
