import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/between-the-lines",
        destination: "https://jacob-aronson-data.github.io/between-the-lines/",
      },
      {
        source: "/between-the-lines/:path*",
        destination: "https://jacob-aronson-data.github.io/between-the-lines/:path*",
      },
    ];
  },
};

export default nextConfig;