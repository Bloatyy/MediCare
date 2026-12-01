/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    const apiBase = (process.env.API_BASE_URL ?? '')
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/api$/i, '');

    if (!apiBase) {
      return [];
    }

    return [
      {
        source: '/api/:path*',
        destination: `${apiBase}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
