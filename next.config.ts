import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  redirects: async () =>
    Object.entries({
      introduction: "/docs",
      installation: "/docs",
      usage: "/docs/examples",
      advanced: "/docs/examples",
      api: "/docs/reference",
    }).map(([page, destination]) => ({
      source: `/docs/${page}`,
      destination,
      permanent: true,
    })),
};

export default nextConfig;
