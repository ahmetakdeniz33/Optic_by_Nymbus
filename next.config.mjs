/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ESLint runs separately via npm run lint. Skip during build to avoid
    // es-abstract version conflict with Node 26 + eslint-config-next 14.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
