import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  redirects: async () =>
    Object.entries({
      introduction: "/docs",
      installation: "/docs",
      usage: "/docs/components/date-picker",
      advanced: "/docs/forms",
      api: "/docs/date-functions",
      examples: "/docs/components/date-picker",
      reference: "/docs/components/date-picker",
    }).map(([page, destination]) => ({
      source: `/docs/${page}`,
      destination,
      permanent: true,
    })),
};

export default nextConfig;
