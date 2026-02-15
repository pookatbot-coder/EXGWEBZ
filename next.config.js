/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'i.ibb.co', pathname: '/**' }],
  },
  experimental: {
    serverComponentsExternalPackages: ['sql.js'],
  },
}

module.exports = nextConfig
