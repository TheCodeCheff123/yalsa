import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run build` writes the finished app to out/, ready for any static host.
  output: "export",
  trailingSlash: true,
  // Arabic and English each have a root layout, so the 404 page stands on its own.
  experimental: { globalNotFound: true },
  devIndicators: false,
  reactStrictMode: true,
};
export default nextConfig;
