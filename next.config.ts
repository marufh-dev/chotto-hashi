import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  transpilePackages: ["@chotto/core"],
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rvlrtvofpnnihfewjsqo.supabase.co",
        pathname: "/storage/v1/object/public/art/**",
      },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
    ]}];
  },
};
export default nextConfig;
