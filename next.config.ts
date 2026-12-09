import type { NextConfig } from "next";

const FRAME_ANCESTORS = [
  "'self'",
  "https://grainehdf.fr",
  "https://*.grainehdf.fr",
].join(" ");

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${FRAME_ANCESTORS}`,
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/admin", destination: "/admin/index.html" },
      { source: "/admin/help", destination: "/admin/help.html" },
    ];
  },
};

export default nextConfig;
