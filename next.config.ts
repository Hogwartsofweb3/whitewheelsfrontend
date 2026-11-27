import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "white-wheels-backend.onrender.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    turbo: {},
  },
};

export default nextConfig;
