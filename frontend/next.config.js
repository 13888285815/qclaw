/** @type {import('next').NextConfig} */
const nextConfig = {
  // 启用 i18n（可选，如果你想用 Next.js 内置 i18n）
  // i18n: {
  //   locales: ['zh', 'en', 'ja', 'de', 'ar'],
  //   defaultLocale: 'en',
  //   localeDetection: false, // 我们自己检测
  // },
  
  // 图片域名配置
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        domain: '**',
      },
    ],
  },
  
  // 实验性功能
  experimental: {
    // 如果需要服务器组件国际化
  },
};

module.exports = nextConfig;
