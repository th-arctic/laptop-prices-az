import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "kontakt.az" },
      { protocol: "https", hostname: "bakuelectronics.az" },
      { protocol: "https", hostname: "irshad.az" },
      { protocol: "https", hostname: "notebooks.az" },
      { protocol: "https", hostname: "gamenotebaku.az" },
      { protocol: "https", hostname: "deltastore.az" },
    ],
  },
  serverExternalPackages: ["puppeteer"],
};

export default nextConfig;