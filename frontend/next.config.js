/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'i.ytimg.com',
      'img.youtube.com',
      'i0.hdslb.com',
      'i1.hdslb.com',
      'i2.hdslb.com',
    ],
  },
};

module.exports = nextConfig;