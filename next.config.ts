import type { NextConfig } from "next"

const staticExport = process.env.ENTROPY_STATIC_EXPORT === "1"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  ...(!staticExport && {
    cacheComponents: true,
    partialPrefetching: true,
  }),
  ...(staticExport && {
    output: "export" as const,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
    trailingSlash: true,
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
