import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { cpus: 2 },
  outputFileTracingIncludes: {
    "/api/**/*": ["./drizzle/*.sql"],
  },
};

export default nextConfig;
