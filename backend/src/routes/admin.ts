import { Router, Request, Response } from 'express';
import { PrismaClient, NewsStatus } from '@prisma/client';
import { adminMiddleware } from '../middleware/auth';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

// 新闻创建/编辑 schema
const newsSchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  content: z.string().optional(),
  imageUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPremium: z.boolean().optional(),
  sourceUrl: z.string().url().optional(),
  sourceName: z.string().optional(),
});

/**
 * 发布新闻
 * POST /api/admin/news
 */
router.post('/news', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const data = newsSchema.parse(req.body);
    
    const news = await prisma.news.create({
      data: {
        title: data.title,
        summary: data.summary,
        content: data.content,
        imageUrl: data.imageUrl,
        videoUrl: data.videoUrl,
        category: data.category || '综合',
        tags: data.tags || [],
        isPremium: data.isPremium || false,
        sourceUrl: data.sourceUrl || '',
        sourceName: data.sourceName || '管理员发布',
        sourceType: 'manual',
        status: NewsStatus.published,
        publishedAt: new Date(),
      },
    });
    
    // 记录操作日志
    await prisma.auditLog.create({
      data: {
        action: 'create',
        entityType: 'news',
        entityId: news.id,
        newValue: news,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });
    
    res.status(201).json(news);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Create news error:', error);
    res.status(500).json({ error: 'Failed to create news' });
  }
});

/**
 * 编辑新闻
 * PUT /api/admin/news/:id
 */
router.put('/news/:id', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = newsSchema.partial().parse(req.body);
    
    const oldNews = await prisma.news.findUnique({ where: { id } });
    if (!oldNews) {
      return res.status(404).json({ error: 'News not found' });
    }
    
    const news = await prisma.news.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    
    // 记录操作日志
    await prisma.auditLog.create({
      data: {
        action: 'update',
        entityType: 'news',
        entityId: id,
        oldValue: oldNews,
        newValue: news,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });
    
    res.json(news);
  } catch (error) {
    console.error('Update news error:', error);
    res.status(500).json({ error: 'Failed to update news' });
  }
});

/**
 * 撤回新闻（可溯源召回）
 * POST /api/admin/news/:id/withdraw
 */
router.post('/news/:id/withdraw', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const oldNews = await prisma.news.findUnique({ where: { id } });
    if (!oldNews) {
      return res.status(404).json({ error: 'News not found' });
    }
    
    const news = await prisma.news.update({
      where: { id },
      data: {
        status: NewsStatus.withdrawn,
        withdrawnAt: new Date(),
        withdrawnReason: reason,
        withdrawnBy: 'admin', // TODO: 从 auth 获取
      },
    });
    
    // 记录操作日志
    await prisma.auditLog.create({
      data: {
        action: 'withdraw',
        entityType: 'news',
        entityId: id,
        oldValue: oldNews,
        newValue: news,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });
    
    res.json({
      success: true,
      message: 'News withdrawn successfully',
      news,
    });
  } catch (error) {
    console.error('Withdraw news error:', error);
    res.status(500).json({ error: 'Failed to withdraw news' });
  }
});

/**
 * 下架新闻（软删除）
 * DELETE /api/admin/news/:id
 */
router.delete('/news/:id', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const oldNews = await prisma.news.findUnique({ where: { id } });
    if (!oldNews) {
      return res.status(404).json({ error: 'News not found' });
    }
    
    const news = await prisma.news.update({
      where: { id },
      data: {
        status: NewsStatus.deleted,
      },
    });
    
    // 记录操作日志
    await prisma.auditLog.create({
      data: {
        action: 'delete',
        entityType: 'news',
        entityId: id,
        oldValue: oldNews,
        newValue: news,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });
    
    res.json({
      success: true,
      message: 'News deleted successfully',
    });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ error: 'Failed to delete news' });
  }
});

/**
 * 恢复已撤回/删除的新闻
 * POST /api/admin/news/:id/restore
 */
router.post('/news/:id/restore', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const news = await prisma.news.update({
      where: { id },
      data: {
        status: NewsStatus.published,
        withdrawnAt: null,
        withdrawnReason: null,
        withdrawnBy: null,
      },
    });
    
    res.json({
      success: true,
      message: 'News restored successfully',
      news,
    });
  } catch (error) {
    console.error('Restore news error:', error);
    res.status(500).json({ error: 'Failed to restore news' });
  }
});

/**
 * 获取操作日志
 * GET /api/admin/logs
 */
router.get('/logs', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const entityType = req.query.entityType as string;
    
    const where: any = {};
    if (entityType) {
      where.entityType = entityType;
    }
    
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);
    
    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

/**
 * 获取统计数据
 * GET /api/admin/stats
 */
router.get('/stats', adminMiddleware, async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      activeSubscribers,
      totalNews,
      totalVideos,
      todayViews,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          subscriptionTier: { not: 'free' },
          subscriptionExpiresAt: { gte: new Date() },
        },
      }),
      prisma.news.count({ where: { status: NewsStatus.published } }),
      prisma.video.count({ where: { status: 'active' as any } }),
      prisma.newsView.count({
        where: {
          viewedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);
    
    res.json({
      users: {
        total: totalUsers,
        subscribers: activeSubscribers,
        conversionRate: totalUsers > 0 ? (activeSubscribers / totalUsers * 100).toFixed(2) : '0',
      },
      content: {
        news: totalNews,
        videos: totalVideos,
      },
      today: {
        views: todayViews,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;