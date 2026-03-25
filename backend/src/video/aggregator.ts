import { PrismaClient, VideoStatus } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

/**
 * 视频来源配置
 */
export const VIDEO_SOURCES = {
  youtube: {
    name: 'YouTube',
    color: '#FF0000',
    trendingUrl: 'https://www.googleapis.com/youtube/v3/videos',
  },
  bilibili: {
    name: 'Bilibili',
    color: '#00A1D6',
    trendingUrl: 'https://api.bilibili.com/x/web-interface/ranking/v2',
  },
  tiktok: {
    name: 'TikTok',
    color: '#000000',
    trendingUrl: 'https://www.tiktok.com/api/trending/',
  },
};

/**
 * 视频聚合服务
 */
export class VideoAggregator {
  
  /**
   * 获取 YouTube Trending（需要 API Key）
   */
  async fetchYouTubeTrending(apiKey: string, maxResults: number = 10) {
    try {
      console.log('📺 Fetching YouTube trending...');
      
      const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          chart: 'mostPopular',
          maxResults,
          regionCode: 'US',
          key: apiKey,
        },
      });
      
      const videos = response.data.items || [];
      const today = new Date();
      
      for (let i = 0; i < videos.length; i++) {
        const item = videos[i];
        const videoId = item.id;
        
        // 检查是否已存在
        const existing = await prisma.video.findFirst({
          where: {
            sourcePlatform: 'youtube',
            sourceId: videoId,
            rankDate: {
              gte: new Date(today.setHours(0, 0, 0, 0)),
            },
          },
        });
        
        if (existing) continue;
        
        await prisma.video.create({
          data: {
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnailUrl: item.snippet.thumbnails.maxres?.url || 
                          item.snippet.thumbnails.high?.url ||
                          item.snippet.thumbnails.default?.url,
            sourcePlatform: 'youtube',
            sourceId: videoId,
            sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`,
            rank: i + 1,
            rankDate: today,
            duration: this.parseDuration(item.contentDetails.duration),
            viewCount: parseInt(item.statistics.viewCount) || 0,
            publishedAt: item.snippet.publishedAt ? new Date(item.snippet.publishedAt) : undefined,
          },
        });
      }
      
      console.log(`✅ Saved ${videos.length} YouTube videos`);
      return videos.length;
    } catch (error) {
      console.error('Failed to fetch YouTube trending:', error);
      return 0;
    }
  }
  
  /**
   * 解析 YouTube 时长格式 (PT1H2M3S -> 3723秒)
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');
    
    return hours * 3600 + minutes * 60 + seconds;
  }
  
  /**
   * 获取 Bilibili 热门视频
   */
  async fetchBilibiliTrending(maxResults: number = 10) {
    try {
      console.log('📺 Fetching Bilibili trending...');
      
      const response = await axios.get('https://api.bilibili.com/x/web-interface/ranking/v2', {
        params: {
          rid: 0, // 全部分区
          type: 'all',
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.bilibili.com',
        },
      });
      
      const list = response.data.data?.list || [];
      const videos = list.slice(0, maxResults);
      const today = new Date();
      
      for (let i = 0; i < videos.length; i++) {
        const item = videos[i];
        const bvid = item.bvid;
        
        // 检查是否已存在
        const existing = await prisma.video.findFirst({
          where: {
            sourcePlatform: 'bilibili',
            sourceId: bvid,
            rankDate: {
              gte: new Date(today.setHours(0, 0, 0, 0)),
            },
          },
        });
        
        if (existing) continue;
        
        await prisma.video.create({
          data: {
            title: item.title,
            description: item.desc,
            thumbnailUrl: item.pic,
            sourcePlatform: 'bilibili',
            sourceId: bvid,
            sourceUrl: `https://www.bilibili.com/video/${bvid}`,
            embedUrl: `//player.bilibili.com/player.html?bvid=${bvid}&high_quality=1`,
            rank: i + 1,
            rankDate: today,
            duration: item.duration,
            viewCount: item.stat?.view || 0,
            publishedAt: item.pubdate ? new Date(item.pubdate * 1000) : undefined,
          },
        });
      }
      
      console.log(`✅ Saved ${videos.length} Bilibili videos`);
      return videos.length;
    } catch (error) {
      console.error('Failed to fetch Bilibili trending:', error);
      return 0;
    }
  }
  
  /**
   * 获取今日 Top 10 视频
   */
  async getTodayTop10() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const videos = await prisma.video.findMany({
      where: {
        status: VideoStatus.active,
        rankDate: {
          gte: today,
        },
      },
      orderBy: { rank: 'asc' },
      take: 10,
    });
    
    return videos;
  }
  
  /**
   * 聚合所有来源
   */
  async aggregateAll() {
    console.log('🚀 Starting video aggregation...');
    
    const youtubeKey = process.env.YOUTUBE_API_KEY;
    const results = {
      youtube: 0,
      bilibili: 0,
    };
    
    if (youtubeKey) {
      results.youtube = await this.fetchYouTubeTrending(youtubeKey);
    }
    
    results.bilibili = await this.fetchBilibiliTrending();
    
    console.log('🎉 Video aggregation complete:', results);
    return results;
  }
}

export const videoAggregator = new VideoAggregator();