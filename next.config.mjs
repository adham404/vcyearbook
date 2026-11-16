// Plain ESM (not next.config.ts): Firebase's Next.js adapter transpiles a TS config into a CJS
// `exports.default` object that Next.js does not recognise at runtime, which silently drops these options.
// cacheComponents stays off: the adapter uploads Partial Prerender shells as static HTML, so the
// request-time parts of `/` and `/admin` would never render on Firebase Hosting.
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Photo submissions go through a Server Action; phone photos are often 3-8 MB.
    serverActions: { bodySizeLimit: "10mb" },
  },
};

export default nextConfig;
