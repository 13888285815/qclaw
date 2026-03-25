import { PrismaClient, VideoStatus } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

/**
 * 视频聚合服务
 * 只使用无需登录的公开数据源
 * 视频播放使用官方嵌入播放器，无需登录
 */
export class VideoAggregator {
  
  /**
   * 获取 Bilibili 热门视频 - 无需登录
   * Bilibili 公开 API，无需认证
   */
  async fetchBilibiliTrending(maxResults: number = 10) {
    try {
      console.log('📺 Fetching Bilibili trending (public API)...');
      
      const response = await axios.get('https://api.bilibili.com/x/web-interface/ranking/v2', {
        params: {
          rid: 0, // 全部分区
          type: 'all',
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://www.bilibili.com',
          'Accept': 'application/json',
        },
        timeout: 10000,
      });
      
      const list = response.data.data?.list || [];
      const videos = list.slice(0, maxResults);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let savedCount = 0;
      
      for (let i = 0; i < videos.length; i++) {
        const item = videos[i];
        const bvid = item.bvid;
        
        // 检查是否已存在
        const existing = await prisma.video.findFirst({
          where: {
            sourcePlatform: 'bilibili',
            sourceId: bvid,
            rankDate: {
              gte: today,
            },
          },
        });
        
        if (existing) continue;
        
        try {
          await prisma.video.create({
            data: {
              title: item.title || 'Untitled',
              description: item.desc || '',
              thumbnailUrl: item.pic || '',
              sourcePlatform: 'bilibili',
              sourceId: bvid,
              sourceUrl: `https://www.bilibili.com/video/${bvid}`,
              // 使用 Bilibili 官方嵌入播放器，无需登录
              embedUrl: `https://player.bilibili.com/player.html?bvid=${bvid}&high_quality=1&danmaku=0&autoplay=0`,
              rank: i + 1,
              rankDate: today,
              duration: item.duration || 0,
              viewCount: item.stat?.view || 0,
              publishedAt: item.pubdate ? new Date(item.pubdate * 1000) : new Date(),
              status: VideoStatus.active,
              isPremium: true,
            },
          });
          savedCount++;
        } catch (dbError) {
          console.error(`Failed to save video ${bvid}:`, dbError);
        }
      }
      
      console.log(`✅ Saved ${savedCount} Bilibili videos`);
      return savedCount;
    } catch (error) {
      console.error('❌ Failed to fetch Bilibili trending:', error);
      return 0;
    }
  }
  
  /**
   * 获取 YouTube Trending - 需要 API Key
   * 如果未配置 API Key，则跳过
   */
  async fetchYouTubeTrending(maxResults: number = 10) {
    const apiKey = process.env.YOUTUBE_API_KEY;
    
    if (!apiKey) {
      console.log('⚠️ YouTube API Key not configured, skipping YouTube');
      return 0;
    }
    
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
        timeout: 10000,
      });
      
      const videos = response.data.items || [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let savedCount = 0;
      
      for (let i = 0; i < videos.length; i++) {
        const item = videos[i];
        const videoId = item.id;
        
        // 检查是否已存在
        const existing = await prisma.video.findFirst({
          where: {
            sourcePlatform: 'youtube',
            sourceId: videoId,
            rankDate: {
              gte: today,
            },
          },
        });
        
        if (existing) continue;
        
        try {
          await prisma.video.create({
            data: {
              title: item.snippet.title || 'Untitled',
              description: item.snippet.description || '',
              thumbnailUrl: item.snippet.thumbnails?.high?.url || 
                            item.snippet.thumbnails?.default?.url || '',
              sourcePlatform: 'youtube',
              sourceId: videoId,
              sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
              // YouTube 官方嵌入播放器，无需登录
              embedUrl: `https://www.youtube.com/embed/${videoId}`,
              rank: i + 1,
              rankDate: today,
              duration: this.parseDuration(item.contentDetails?.duration),
              viewCount: parseInt(item.statistics?.viewCount) || 0,
              publishedAt: item.snippet.publishedAt ? new Date(item.snippet.publishedAt) : new Date(),
              status: VideoStatus.active,
              isPremium: true,
            },
          });
          savedCount++;
        } catch (dbError) {
          console.error(`Failed to save video ${videoId}:`, dbError);
        }
      }
      
      console.log(`✅ Saved ${savedCount} YouTube videos`);
      return savedCount;
    } catch (error) {
      console.error('❌ Failed to fetch YouTube trending:', error);
      return 0;
    }
  }
  
  /**
   * 解析 YouTube 时长格式
   */
  private parseDuration(duration: string): number {
    if (!duration) return 0;
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');
    
    return hours * 3600 + minutes * 60 + seconds;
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
   * 聚合所有来源 - 无需登录
   * 优先使用公开 API，无需认证
   */
  async aggregateAll() {
    console.log('🚀 Starting video aggregation (public sources only)...');
    
    const results = {
      bilibili: 0,
      youtube: 0,
    };
    
    // Bilibili - 公开 API，无需登录
    results.bilibili = await this.fetchBilibiliTrending(10);
    
    // YouTube - 需要 API Key（可选）
    results.youtube = await this.fetchYouTubeTrending(10);
    
    console.log('🎉 Video aggregation complete:', results);
    return results;
  }
  
  /**
   * 健康检查 - 测试视频源是否可用
   */
  async healthCheck() {
    console.log('🏥 Running health check on video sources...');
    const results = [];
    
    // 检查 Bilibili
    try {
      const response = await axios.get('https://api.bilibili.com/x/web-interface/ranking/v2', {
        params: { rid: 0, type: 'all' },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.bilibili.com',
        },
        timeout: 5000,
      });
      
      if (response.data?.data?.list) {
        results.push({
          name: 'Bilibili',
          status: 'ok',
          items: response.data.data.list.length,
        });
      } else {
        results.push({
          name: 'Bilibili',
          status: 'error',
          error: 'Invalid response format',
        });
      }
    } catch (error) {
      results.push({
        name: 'Bilibili',
        status: 'error',
        error: (error as Error).message,
      });
    }
    
    // 检查 YouTube (如果配置了 API Key)
    if (process.env.YOUTUBE_API_KEY) {
      try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
          params: {
            part: 'snippet',
            chart: 'mostPopular',
            maxResults: 1,
            regionCode: 'US',
            key: process.env.YOUTUBE_API_KEY,
          },
          timeout: 5000,
        });
        
        results.push({
          name: 'YouTube',
          status: 'ok',
          items: response.data.items?.length || 0,
        });
      } catch (error) {
        results.push({
          name: 'YouTube',
          status: 'error',
          error: (error as Error).message,
        });
      }
    } else {
      results.push({
        name: 'YouTube',
        status: 'skipped',
        error: 'API Key not configured',
      });
    }
    
    console.log('Health check results:');
    results.forEach(r => {
      if (r.status === 'ok') {
        console.log(`  ✅ ${r.name}: ${r.items} items available`);
      } else if (r.status === 'skipped') {
        console.log(`  ⏭️  ${r.name}: ${r.error}`);
      } else {
        console.log(`  ❌ ${r.name}: ${r.error}`);
      }
    });
    
    return results;
  }
}

export const videoAggregator = new VideoAggregator();