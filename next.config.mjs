const API_URL = process.env.API_URL || `http://localhost:${process.env.API_PORT || 4000}`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  async redirects() {
    return [
      { source: "/welcome", destination: "/signup", permanent: true },
      { source: "/passwordReset", destination: "/login", permanent: true },
    ];
  },
};

export default nextConfig;
