/** @type {import('next').NextConfig} */
module.exports = {
  distDir: process.env.NODE_ENV === "production" ? "../app" : ".next",
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "getstream.io",
      },
    ],
  },
  webpack: (config) => {
    return config;
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/home",
        permanent: false, // Temporary redirect (302)
      },
    ];
  },
};
