'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { ArrowLeft, Lock, Clock, Eye, Share2 } from 'lucide-react';

interface NewsDetail {
  id: string;
  title: string;
  summary: string;
  content: string;
  imageUrl: string;
  videoUrl: string;
  sourceName: string;
  sourceUrl: string;
  category: string;
  viewCount: number;
  publishedAt: string;
  needsSubscription: boolean;
  message?: string;
}

export default function NewsDetailPage({ params }: { params: { id: string } }) {
  const { isSubscribed } = useAuthStore();
  
  const { data, isLoading } = useQuery({
    queryKey: ['news', params.id],
    queryFn: () => newsApi.getDetail(params.id),
  });
  
  const news: NewsDetail = data?.data;
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container-responsive py-8">
          <div className="skeleton h-8 w-3/4 mb-4" />
          <div className="skeleton h-4 w-1/2 mb-8" />
          <div className="skeleton h-64 w-full mb-8" />
          <div className="space-y-4">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
          </div>
        </div>
      </div>
    );
  }
  
  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">新闻不存在</h1>
          <Link href="/" className="btn btn-primary">
            返回首页
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航 */}
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="container-responsive py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
              <ArrowLeft className="w-5 h-5" />
              返回
            </Link>
            <button className="text-gray-600 hover:text-gray-900">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>
      
      <article className="container-responsive py-8">
        {/* 标题 */}
        <header className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">{news.title}</h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="bg-gray-100 px-2 py-1 rounded">{news.category}</span>
            <span>{news.sourceName}</span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {news.viewCount}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {new Date(news.publishedAt).toLocaleDateString('zh-CN')}
            </span>
          </div>
        </header>
        
        {/* 封面图 */}
        {news.imageUrl && (
          <div className="mb-8 rounded-xl overflow-hidden">
            <img 
              src={news.imageUrl} 
              alt={news.title}
              className="w-full max-h-96 object-cover"
            />
          </div>
        )}
        
        {/* 内容 */}
        <div className="prose prose-lg max-w-none">
          {news.needsSubscription ? (
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-8 text-center">
              <Lock className="w-16 h-16 text-primary-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">订阅后阅读完整内容</h2>
              <p className="text-gray-600 mb-6">
                {news.summary}
              </p>
              <Link 
                href="/subscribe"
                className="btn btn-primary inline-block"
              >
                立即订阅 ¥9.9/月
              </Link>
              <p className="text-sm text-gray-500 mt-4">
                原文链接: <a href={news.sourceUrl} target="_blank" rel="noopener" className="text-primary-500">{news.sourceName}</a>
              </p>
            </div>
          ) : (
            <>
              <p className="text-gray-600 text-lg mb-6">{news.summary}</p>
              <div 
                className="text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: news.content }}
              />
            </>
          )}
        </div>
        
        {/* 来源 */}
        <div className="mt-12 pt-8 border-t">
          <p className="text-gray-500">
            来源: <a href={news.sourceUrl} target="_blank" rel="noopener" className="text-primary-500 hover:underline">{news.sourceName}</a>
          </p>
        </div>
      </article>
    </div>
  );
}