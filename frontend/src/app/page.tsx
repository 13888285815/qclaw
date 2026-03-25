'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useResponsive } from '@/hooks/useDevice';
import { Newspaper, Lock, ChevronRight, Clock, Eye } from 'lucide-react';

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
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container-responsive py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Newspaper className="w-8 h-8 text-primary-500" />
              <span className="text-xl font-bold">热点新闻</span>
            </Link>
            
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  {isSubscribed ? (
                    <span className="text-sm text-green-600 font-medium">
                      ✓ 已订阅
                    </span>
                  ) : (
                    <Link 
                      href="/subscribe"
                      className="btn btn-primary text-sm"
                    >
                      订阅 ¥9.9/月
                    </Link>
                  )}
                  <Link href="/profile" className="text-gray-600 hover:text-gray-900">
                    我的
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-600 hover:text-gray-900">
                    登录
                  </Link>
                  <Link href="/register" className="btn btn-primary text-sm">
                    注册
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      {/* 分类筛选 */}
      <div className="bg-white border-b">
        <div className="container-responsive py-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                selectedCategory === '' 
                  ? 'bg-primary-500 text-white' 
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
                    ? 'bg-primary-500 text-white' 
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
      <main className="container-responsive py-6">
        {/* 订阅提示 */}
        {!isSubscribed && (
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 mb-8 text-white">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold mb-2">解锁全部内容</h2>
                <p className="text-primary-100">
                  订阅后解锁所有新闻和视频，每日精选热点资讯
                </p>
              </div>
              <Link 
                href="/subscribe"
                className="bg-white text-primary-600 px-6 py-3 rounded-lg font-bold hover:bg-primary-50 transition"
              >
                立即订阅 ¥9.9/月
              </Link>
            </div>
          </div>
        )}
        
        {/* 新闻列表 */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card p-4">
                <div className="skeleton h-6 w-3/4 mb-2" />
                <div className="skeleton h-4 w-full mb-2" />
                <div className="skeleton h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {news.map((item) => (
              <Link 
                key={item.id} 
                href={`/news/${item.id}`}
                className="card card-hover p-4 flex gap-4"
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
                      <Lock className="w-5 h-5 text-primary-500 flex-shrink-0" />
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
        )}
        
        {/* 视频入口 */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">每日 Top 10 视频</h2>
            <Link 
              href="/videos"
              className="text-primary-500 hover:text-primary-600 flex items-center gap-1"
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Link 
                key={i}
                href="/videos"
                className="card card-hover overflow-hidden"
              >
                <div className="aspect-video bg-gray-200 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-bold text-gray-400">#{i + 1}</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    热门
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium line-clamp-2">点击查看今日热门视频</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      
      {/* 底部 */}
      <footer className="bg-white border-t mt-12 py-8">
        <div className="container-responsive text-center text-gray-500">
          <p>© 2024 热点新闻订阅. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

// 格式化时间
function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
}