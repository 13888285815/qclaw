'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useResponsive } from '@/hooks/useDevice';
import { useLanguage } from '@/hooks/useLanguage';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { Newspaper, Lock, ChevronRight, Clock, Eye, Globe } from 'lucide-react';

interface News {
  id: string;
  title: string;
  summary: string;
  imageUrl: string;
  category: string;
  sourceName: string;
  viewCount: number;
  isPremium: boolean;
  publishedAt: string;
}

export default function HomePage() {
  const { t, language, isLoading: langLoading } = useLanguage();
  const { isAuthenticated, isSubscribed } = useAuthStore();
  const { isMobile } = useResponsive();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  // 获取新闻列表
  const { data: newsData, isLoading } = useQuery({
    queryKey: ['news', selectedCategory],
    queryFn: () => newsApi.getList({ 
      page: 1, 
      limit: 20,
      category: selectedCategory || undefined,
    }),
  });
  
  // 获取分类
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => newsApi.getCategories(),
  });
  
  const news: News[] = newsData?.data?.data || [];
  const categories = categoriesData?.data || [];
  
  // RTL 适配
  const isRTL = language === 'ar';
  
  if (langLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>{t('common.loading')}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-2xl">📰</span>
                <span className="text-xl font-bold text-gray-900">
                  {t('home.title')}
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-gray-600 hover:text-blue-600 font-medium">
                {t('common.home')}
              </Link>
              <Link href="/news" className="text-gray-600 hover:text-blue-600 font-medium">
                {t('common.news')}
              </Link>
              <Link href="/videos" className="text-gray-600 hover:text-blue-600 font-medium">
                {t('common.videos')}
              </Link>
              <Link href="/subscribe" className="text-gray-600 hover:text-blue-600 font-medium">
                {t('common.subscribe')}
              </Link>
              
              {/* Language Switcher */}
              <div className="border-l border-gray-200 pl-4 flex items-center gap-2">
                <Globe className="w-4 h-4 text-gray-400" />
                <LanguageSwitcher variant="flags" showLabel={false} />
              </div>
              
              {/* Auth Buttons */}
              {isAuthenticated ? (
                <>
                  {isSubscribed ? (
                    <span className="text-sm text-green-600 font-medium">✓ 已订阅</span>
                  ) : (
                    <Link href="/subscribe" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">
                      订阅 ¥9.9/月
                    </Link>
                  )}
                  <Link href="/profile" className="text-gray-600 hover:text-gray-900">
                    {t('common.profile')}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">
                    {t('common.login')}
                  </Link>
                  <Link href="/register" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">
                    {t('common.register')}
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu */}
            <div className="md:hidden flex items-center gap-2">
              <LanguageSwitcher variant="flags" />
              <button className="p-2 rounded-lg hover:bg-gray-100">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* 分类筛选 */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                selectedCategory === '' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {categories.map((cat: any) => (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                  selectedCategory === cat.name 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 订阅提示 */}
        {!isSubscribed && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 mb-8 text-white">
            <div className={`flex flex-col md:flex-row items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className={isRTL ? 'text-right' : ''}>
                <h2 className="text-xl font-bold mb-2">{t('home.title')}</h2>
                <p className="text-blue-100">{t('home.subtitle')}</p>
              </div>
              <Link 
                href="/subscribe"
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-blue-50 transition whitespace-nowrap"
              >
                立即订阅 ¥9.9/月
              </Link>
            </div>
          </div>
        )}
        
        {/* 最新新闻标题 */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">🔥</span>
            {t('home.latestNews')}
          </h2>
        </div>
        
        {/* 新闻列表 */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="h-6 w-3/4 bg-gray-200 rounded mb-2 animate-pulse"></div>
                <div className="h-4 w-full bg-gray-200 rounded mb-2 animate-pulse"></div>
                <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : news.length > 0 ? (
          <div className="space-y-4">
            {news.map((item) => (
              <Link 
                key={item.id} 
                href={`/news/${item.id}`}
                className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex gap-4"
              >
                {/* 缩略图 */}
                {item.imageUrl && (
                  <div className="flex-shrink-0 w-32 h-24 md:w-40 md:h-28 rounded-lg overflow-hidden bg-gray-200">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
                      {item.title}
                    </h3>
                    {item.isPremium && (
                      <Lock className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                    {item.summary}
                  </p>
                  
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span className="bg-gray-100 px-2 py-1 rounded">
                      {item.category}
                    </span>
                    <span>{item.sourceName}</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {item.viewCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatTime(item.publishedAt)}
                    </span>
                  </div>
                </div>
                
                <ChevronRight className="w-6 h-6 text-gray-400 self-center flex-shrink-0" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <span className="text-4xl mb-4 block">📭</span>
            <p>{t('home.noData')}</p>
          </div>
        )}
        
        {/* 视频入口 */}
        <div className="mt-12">
          <div className={`flex items-center justify-between mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <span className="text-2xl">🎬</span>
              {t('common.videos')}
            </h2>
            <Link 
              href="/videos"
              className="text-blue-500 hover:text-blue-600 flex items-center gap-1"
            >
              {t('home.viewMore')} <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Link 
                key={i}
                href="/videos"
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="aspect-video bg-gray-200 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-bold text-gray-400">#{i + 1}</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    TOP
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium line-clamp-2">
                    {t('home.trending')} #{i + 1}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      
      {/* 底部 */}
      <footer className="bg-white border-t mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          <div className={`flex justify-center gap-4 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <LanguageSwitcher variant="inline" />
          </div>
          <p>{t('footer.copyright')}</p>
        </div>
      </footer>
    </div>
  );
}

// 格式化时间（支持多语言）
function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString();
}
