import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  // Dev and build must not share a cache folder: a build overwriting .next under a running dev server
  // is what caused the "Cannot read properties of undefined (reading 'call')" crashes.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
