import type { NextConfig } from 'next';

const config: NextConfig = {
  // Static files only: no server, no backend (ADR 0001). `next build` writes them to out/.
  output: 'export',
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default config;
