import type { NextConfig } from 'next';

function origin(name: string): string {
  const value = process.env[name];
  const url = URL.canParse(value ?? '') ? new URL(value!) : undefined;
  if (!url || url.protocol !== 'https:' || url.href !== url.origin + '/' ||
      !/^[a-z0-9.-]+$/i.test(url.hostname)) {
    throw new Error(name + ' must be an HTTPS origin without a path or wildcard.');
  }
  return url.origin;
}

const environment = process.env.DEMO_ENV || 'test';
if (environment !== 'test' && environment !== 'production') {
  throw new Error('DEMO_ENV must be test or production.');
}

const prefix = environment.toUpperCase();
const apiUrl = origin(prefix + '_API_URL');
const deployedSite = origin(prefix + '_SITE_URL');
const siteUrl = process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : deployedSite;
process.env.AUTH_URL = siteUrl;
process.env.NEXTAUTH_URL = siteUrl;

const imageOrigins = new Set([
  apiUrl,
  deployedSite,
  ...(process.env.EXTRA_IMAGE_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean)
    .map(value => {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.href !== url.origin + '/' || !/^[a-z0-9.-]+$/i.test(url.hostname)) {
        throw new Error('EXTRA_IMAGE_ORIGINS must contain HTTPS origins without paths or wildcards.');
      }
      return url.origin;
    }),
]);

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: apiUrl,
    AUTH_URL: siteUrl,
    NEXTAUTH_URL: siteUrl,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@/components',
      '@/lib',
    ],
    optimisticClientCache: true,
  },
  
  images: {
    remotePatterns: Array.from(imageOrigins, (value) => {
      const { hostname, port } = new URL(value);
      return { protocol: 'https', hostname, port, pathname: '/**' };
    }),
  },

  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  swcMinify: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,

  // ✅ IMPORTANT FOR IIS: Use standalone output
  output: 'standalone',

  // ✅ Set proper trailing slash behavior
  trailingSlash: false,

  // ✅ Asset prefix for IIS (if needed)
  // assetPrefix: process.env.NODE_ENV === 'production' ? '' : undefined,

  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { 
            key: 'Access-Control-Allow-Origin', 
            value: siteUrl
          },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization, Cookie' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;