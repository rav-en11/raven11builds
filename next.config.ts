import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true, // Temporarily ignore ESLint warnings during build
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // turbopack: {
  //   root: process.cwd(),
  // },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  serverExternalPackages: [],
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: /node_modules/,
      };
      // Add logging for file system operations
      const originalFs = require('fs');
      const fs = originalFs.promises || originalFs;
      const logFileOp = (op: string, path: string) => {
        console.log(`[DEBUG] FS ${op}: ${path}`);
      };
      // Monkey patch fs.rename
      const originalRename = fs.rename;
      fs.rename = function(...args: any[]) {
        logFileOp('RENAME', args[0] + ' -> ' + args[1]);
        return originalRename.apply(this, args);
      };
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;