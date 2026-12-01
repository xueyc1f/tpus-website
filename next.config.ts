import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  images: { unoptimized: true },
  experimental: { optimizePackageImports: ['lucide-react'] },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
