import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray lockfile above the project makes Next mis-infer the workspace
  // root; pin it explicitly.
  turbopack: { root: __dirname },
};

export default nextConfig;
