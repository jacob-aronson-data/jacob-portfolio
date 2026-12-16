import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/between-the-lines",
        destination: "https://jacob-aronson-data.github.io/",
      },
      {
        source: "/between-the-lines/:path*",
        destination: "https://jacob-aronson-data.github.io/:path*",
      },
      {
        source: "/assets/:path*",
        destination: "https://jacob-aronson-data.github.io/assets/:path*",
      },
    ];
  },
};

export default nextConfig;