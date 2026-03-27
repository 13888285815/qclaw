import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { LanguageProvider } from '@/hooks/useLanguage';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '热点新闻订阅 - 每日精选资讯',
  description: '每日热点新闻自动推送，9.9元/月订阅，解锁全部内容',
  keywords: '新闻,热点,订阅,资讯,视频',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <LanguageProvider>
          <Providers>
            {children}
          </Providers>
        </LanguageProvider>
      </body>
    </html>
  );
}
