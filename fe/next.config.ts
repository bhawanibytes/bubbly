import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // see src/lib/api.ts
    rewrites: async () => [
        {
            source: "/api/:path*",
            destination: `${process.env.NEXT_PUBLIC_BACKEND_URL}/:path*`,
        },
    ],
    // the project has its own AGENTS.md
    agentRules: false,
    experimental: {
        agentUpgrade: false,
        // a sleeping backend needs time to start
        proxyTimeout: 120_000,
    },
};

export default nextConfig;
