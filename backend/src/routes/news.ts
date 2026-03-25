import { Router, Request, Response } from 'express';
import { PrismaClient, NewsStatus } from '@prisma/client';
import { authMiddleware, optionalAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: any;
      deviceInfo?: { type: string; os: string; userAgent: string };
    }
  }
}

/**
 * 获取新闻列表
 * GET /api/news
 * Query: page, limit, category, search
 */
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const category = req.query.category as string;
    const search = req.query.search as string;
    
    const where: any = {
      status: NewsStatus.published,
    };
    
    if (category) {
      where.category = category;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { summary: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    const [news, total] = await Promise.all([
      prisma.news.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          summary: true,
          imageUrl: true,
          category: true,
          tags: true,
          sourceName: true,
          viewCount: true,
          isPremium: true,
          publishedAt: true,
          createdAt: true,
        },
      }),
      prisma.news.count({ where }),
    ]);
    
    res.json({
      data: news,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

/**
 * 获取新闻详情
 * GET /api/news/:id
 * 订阅用户可查看完整内容，非订阅用户显示摘要+订阅提示
 */
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    const news = await prisma.news.findUnique({
      where: { id },
    });
    
    if (!news) {
      return res.status(404).json({ error: 'News not found' });
    }
    
    // 检查用户订阅状态
    let hasAccess = false;
    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { 
          subscriptionTier: true, 
          subscriptionExpiresAt: true 
        },
      });
      
      if (user && user.subscriptionTier !== 'free') {
        hasAccess = !user.subscriptionExpiresAt || 
          new Date(user.subscriptionExpiresAt) > new Date();
      }
    }
    
    // 增加浏览量
    await prisma.news.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
    
    // 记录浏览
    if (userId) {
      await prisma.newsView.create({
        data: {
          newsId: id,
          userId,
          deviceInfo: JSON.stringify(req.deviceInfo),
        },
      });
    }
    
    // 根据订阅状态返回不同内容
    if (news.isPremium && !hasAccess) {
      res.json({
        ...news,
        content: null,
        videoUrl: null,
        needsSubscription: true,
        message: '请订阅后查看完整内容',
        subscribeUrl: '/subscribe',
      });
    } else {
      res.json({
        ...news,
        needsSubscription: false,
      });
    }
  } catch (error) {
    console.error('Get news detail error:', error);
    res.status(500).json({ error: 'Failed to fetch news detail' });
  }
});

/**
 * 获取新闻分类
 * GET /api/news/categories
 */
router.get('/meta/categories', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.news.groupBy({
      by: ['category'],
      where: { status: NewsStatus.published },
      _count: { id: true },
    });
    
    res.json(categories.map(c => ({
      name: c.category,
      count: c._count.id,
    })));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

export default router;