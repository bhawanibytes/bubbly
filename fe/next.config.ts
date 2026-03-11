import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [new URL("https://lh3.googleusercontent.com/**")],
    },
    // see src/lib/api.ts
    rewrites: async () => [
        {
            source: "/api/:path*",
            destination: `${process.env.NEXT_PUBLIC_BACKEND_URL}/:path*`,
        },
    ],
    // a sleeping backend needs time to start
    experimental: { proxyTimeout: 120_000 },
};

export default nextConfig;
