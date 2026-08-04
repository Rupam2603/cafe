import type { NextConfig } from 'next';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

const nextConfig: NextConfig = {
  transpilePackages: ['three'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    const isDev = process.env.NODE_ENV === 'development';
    // Allow the local socket server (both host aliases) plus any deployed
    // socket origin from env. Also let React Fast Refresh use eval() in dev.
    const socketSources = [
      'http://localhost:5000',
      'ws://localhost:5000',
      'http://127.0.0.1:5000',
      'ws://127.0.0.1:5000',
    ];
    if (SOCKET_URL && !socketSources.includes(SOCKET_URL)) {
      socketSources.push(SOCKET_URL, SOCKET_URL.replace(/^http/, 'ws'));
    }
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://images.unsplash.com https://lh3.googleusercontent.com",
      `connect-src 'self' ${socketSources.join(' ')} https://nominatim.openstreetmap.org https://api.razorpay.com https://checkout.razorpay.com`,
      "frame-src https://checkout.razorpay.com https://www.google.com https://maps.google.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
    ];
  },
  webpack(config) {
    // Handle 3D asset formats (.glb, .gltf, .hdr)
    config.module.rules.push({
      test: /\.(hdr|exr|glb|gltf)$/,
      type: 'asset/resource',
    });
    return config;
  },
};

export default nextConfig;
