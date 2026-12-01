import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "*.vercel.app",
      },
    ],
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      // Admin and login are private
      { source: "/admin/:path*", headers: noindex },
      { source: "/login", headers: noindex },
      // Only the production domain may be indexed (not test., *.vercel.app or localhost)
      {
        source: "/:path*",
        missing: [{ type: "host", value: "^(www\\.)?kesharitravels\\.com$" }],
        headers: noindex,
      },
    ];
  },
};

export default nextConfig;
