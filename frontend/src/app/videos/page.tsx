'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useResponsive } from '@/hooks/useDevice';
import VideoPlayer from '@/components/VideoPlayer';
import { ArrowLeft, Lock, Play, Calendar } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  sourcePlatform: string;
  embedUrl: string;
  rank: number;
  viewCount: number;
  duration: number;
  canPlay: boolean;
  needsSubscription: boolean;
}

export default function VideosPage() {
  const { isSubscribed } = useAuthStore();
  const { isMobile } = useResponsive();
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  
  const { data: videosData, isLoading } = useQuery({
    queryKey: ['videos-top10'],
    queryFn: () => videoApi.getTop10(),
  });
  
  const videos: Video[] = videosData?.data?.videos || [];
  const date = videosData?.data?.date || new Date().toISOString().split('T')[0];
  
  // 默认选中第一个可播放的视频
  useEffect(() => {
    if (videos.length > 0 && !selectedVideo) {
      const playable = videos.find(v => v.canPlay) || videos[0];
      setSelectedVideo(playable);
    }
  }, [videos]);
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航 */}
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="container-responsive py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
              <ArrowLeft className="w-5 h-5" />
              返回首页
            </Link>
            <h1 className="text-lg font-semibold">每日 Top 10 视频</h1>
            <div className="w-20" />
          </div>
        </div>
      </nav>
      
      <main className="container-responsive py-6">
        {/* 日期 */}
        <div className="flex items-center gap-2 text-gray-600 mb-6">
          <Calendar className="w-5 h-5" />
          <span>{date}</span>
        </div>
        
        {/* 主播放器 */}
        {selectedVideo && (
          <div className="mb-8">
            <div className="bg-black rounded-xl overflow-hidden">
              {selectedVideo.needsSubscription ? (
                <div className="aspect-video flex items-center justify-center relative">
                  <img 
                    src={selectedVideo.thumbnailUrl} 
                    alt={selectedVideo.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                  />
                  <div className="relative z-10 text-center p-8">
                    <Lock className="w-16 h-16 text-white mx-auto mb-4" />
                    <p className="text-white text-lg mb-4">订阅后观看完整视频</p>
                    <Link 
                      href="/subscribe"
                      className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-lg inline-block"
                    >
                      立即订阅 ¥9.9/月
                    </Link>
                  </div>
                </div>
              ) : (
                <VideoPlayer
                  src={selectedVideo.embedUrl}
                  poster={selectedVideo.thumbnailUrl}
                  title={selectedVideo.title}
                />
              )}
            </div>
            
            <div className="mt-4">
              <h2 className="text-xl font-bold mb-2">#{selectedVideo.rank} {selectedVideo.title}</h2>
              <p className="text-gray-600">{selectedVideo.description}</p>
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                <span className="bg-gray-100 px-2 py-1 rounded">
                  {selectedVideo.sourcePlatform}
                </span>
                <span>{selectedVideo.viewCount.toLocaleString()} 次观看</span>
                <span>{formatDuration(selectedVideo.duration)}</span>
              </div>
            </div>
          </div>
        )}
        
        {/* 视频列表 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {isLoading ? (
            [...Array(10)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-video bg-gray-200" />
                <div className="p-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))
          ) : (
            videos.map((video) => (
              <div
                key={video.id}
                onClick={() => setSelectedVideo(video)}
                className={`card card-hover overflow-hidden cursor-pointer ${
                  selectedVideo?.id === video.id ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                <div className="aspect-video bg-gray-200 relative">
                  <img 
                    src={video.thumbnailUrl} 
                    alt={video.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-primary-500 text-white text-xs px-2 py-1 rounded font-bold">
                    #{video.rank}
                  </div>
                  {!video.canPlay && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Lock className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {formatDuration(video.duration)}
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium line-clamp-2">{video.title}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}