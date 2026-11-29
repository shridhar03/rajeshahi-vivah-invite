import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/**
 * Static export for GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH is "/<repo-name>" for project pages (set automatically by
 * .github/workflows/deploy.yml) and "" for a custom domain or <user>.github.io.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  reactStrictMode: true,
  transpilePackages: ["three"],
  images: { unoptimized: true },
  // GLSL files are imported as plain strings (see types/glsl.d.ts)
  webpack(config) {
    config.module.rules.push({ test: /\.(glsl|vert|frag)$/, type: "asset/source" });
    return config;
  },
  turbopack: {
    rules: { "*.{glsl,vert,frag}": { loaders: ["raw-loader"], as: "*.js" } },
  },
};

export default withNextIntl(nextConfig);
