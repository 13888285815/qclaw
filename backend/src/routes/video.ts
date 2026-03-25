import { Router, Request, Response } from 'express';
import { PrismaClient, VideoStatus } from '@prisma/client';
import { optionalAuth } from '../middleware/auth';
import { videoAggregator } from '../video/aggregator';

const router = Router();
const prisma = new PrismaClient();

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: any;
    }
  }
}

/**
 * 获取今日 Top 10 视频
 * GET /api/video/top10
 */
router.get('/top10', optionalAuth, async (req: Request, res: Response) => {
  try {
    const videos = await videoAggregator.getTodayTop10();
    
    // 检查用户订阅状态
    let hasAccess = false;
    if (req.userId) {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { subscriptionTier: true, subscriptionExpiresAt: true },
      });
      
      hasAccess = user?.subscriptionTier !== 'free' && 
        (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date());
    }
    
    const processedVideos = videos.map(video => ({
      ...video,
      // 非订阅用户无法直接播放，返回预览图
      canPlay: hasAccess || !video.isPremium,
      needsSubscription: !hasAccess && video.isPremium,
    }));
    
    res.json({
      date: new Date().toISOString().split('T')[0],
      videos: processedVideos,
      userAccess: hasAccess,
    });
  } catch (error) {
    console.error('Get top10 videos error:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
});

/**
 * 获取单个视频详情
 * GET /api/video/:id
 */
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const video = await prisma.video.findUnique({
      where: { id },
    });
    
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    // 增加播放量
    await prisma.video.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
    
    // 检查访问权限
    let hasAccess = false;
    if (req.userId) {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { subscriptionTier: true, subscriptionExpiresAt: true },
      });
      
      hasAccess = user?.subscriptionTier !== 'free' && 
        (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date());
    }
    
    if (video.isPremium && !hasAccess) {
      return res.json({
        ...video,
        embedUrl: null,
        needsSubscription: true,
        message: '请订阅后观看完整视频',
        subscribeUrl: '/subscribe',
      });
    }
    
    // 记录观看
    if (req.userId) {
      await prisma.videoView.create({
        data: {
          videoId: id,
          userId: req.userId,
        },
      });
    }
    
    res.json({
      ...video,
      needsSubscription: false,
    });
  } catch (error) {
    console.error('Get video detail error:', error);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
});

/**
 * 获取历史视频
 * GET /api/video/history?date=YYYY-MM-DD
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    const dateStr = req.query.date as string;
    
    if (!dateStr) {
      return res.status(400).json({ error: 'Date parameter required' });
    }
    
    const date = new Date(dateStr);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    
    const videos = await prisma.video.findMany({
      where: {
        status: VideoStatus.active,
        rankDate: {
          gte: date,
          lt: nextDate,
        },
      },
      orderBy: { rank: 'asc' },
    });
    
    res.json({
      date: dateStr,
      videos,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch video history' });
  }
});

export default router;