import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Photo submissions go through a Server Action; phone photos are often 3-8 MB.
    serverActions: { bodySizeLimit: "10mb" },
  },
};

export default nextConfig;
