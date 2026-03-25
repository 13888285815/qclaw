import { Router, Request, Response } from 'express';
import { PaymentMethod, SubscriptionPlan, SubscriptionStatus, SubscriptionTier } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { paymentService, SUBSCRIPTION_PLANS } from '../payment/service';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/**
 * 获取订阅计划列表
 * GET /api/payment/plans
 */
router.get('/plans', (req: Request, res: Response) => {
  res.json({
    plans: Object.entries(SUBSCRIPTION_PLANS).map(([key, value]) => ({
      id: key,
      ...value,
    })),
  });
});

/**
 * 获取可用支付方式
 * GET /api/payment/methods
 */
router.get('/methods', (req: Request, res: Response) => {
  const methods = [
    {
      id: PaymentMethod.wechat,
      name: '微信支付',
      icon: '/icons/wechat-pay.svg',
      available: process.env.WECHAT_PAY_ENABLED === 'true',
      currencies: ['CNY'],
    },
    {
      id: PaymentMethod.alipay,
      name: '支付宝',
      icon: '/icons/alipay.svg',
      available: process.env.ALIPAY_ENABLED === 'true',
      currencies: ['CNY'],
    },
    {
      id: PaymentMethod.unionpay,
      name: '银联云闪付',
      icon: '/icons/unionpay.svg',
      available: false, // TODO
      currencies: ['CNY'],
    },
    {
      id: PaymentMethod.stripe,
      name: '信用卡 (Stripe)',
      icon: '/icons/stripe.svg',
      available: process.env.STRIPE_ENABLED === 'true',
      currencies: ['USD', 'EUR', 'GBP'],
    },
    {
      id: PaymentMethod.paypal,
      name: 'PayPal',
      icon: '/icons/paypal.svg',
      available: false, // TODO
      currencies: ['USD', 'EUR', 'GBP'],
    },
    {
      id: PaymentMethod.mock,
      name: '模拟支付 (测试)',
      icon: '/icons/mock.svg',
      available: process.env.NODE_ENV !== 'production',
      currencies: ['CNY', 'USD'],
    },
  ];
  
  res.json({ methods });
});

/**
 * 创建订阅支付
 * POST /api/payment/subscribe
 * Body: { plan: 'monthly_9_9' | 'yearly_99', method: PaymentMethod }
 */
router.post('/subscribe', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { plan, method } = req.body;
    const userId = req.userId!;
    
    // 验证计划
    const planConfig = SUBSCRIPTION_PLANS[plan as keyof typeof SUBSCRIPTION_PLANS];
    if (!planConfig) {
      return res.status(400).json({ error: 'Invalid subscription plan' });
    }
    
    // 创建支付订单
    const paymentResult = await paymentService.createPayment({
      userId,
      amount: planConfig.price,
      currency: planConfig.currency as 'CNY' | 'USD',
      method: method as PaymentMethod,
      description: `${planConfig.name}订阅`,
      metadata: { plan, duration: planConfig.duration },
    });
    
    if (!paymentResult.success) {
      return res.status(400).json({ error: paymentResult.message });
    }
    
    res.json({
      success: true,
      payment: paymentResult,
      plan: planConfig,
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

/**
 * 支付回调 (模拟支付确认)
 * POST /api/payment/confirm/:paymentId
 */
router.post('/confirm/:paymentId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params;
    const userId = req.userId!;
    
    // 查找支付记录
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });
    
    if (!payment || payment.userId !== userId) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    // 更新支付状态
    await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: 'paid' as any,
        paidAt: new Date(),
      },
    });
    
    // 获取订阅信息
    const metadata = payment.metadata as any;
    const plan = metadata?.plan || 'monthly_9_9';
    const duration = metadata?.duration || 30;
    
    // 创建订阅
    const subscription = await prisma.subscription.create({
      data: {
        userId,
        plan: plan as SubscriptionPlan,
        status: SubscriptionStatus.active,
        paymentMethod: payment.method,
        paymentId: payment.id,
        expiresAt: new Date(Date.now() + duration * 24 * 60 * 60 * 1000),
      },
    });
    
    // 更新用户订阅状态
    await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionTier: plan === 'yearly_99' ? SubscriptionTier.yearly : SubscriptionTier.monthly,
        subscriptionExpiresAt: subscription.expiresAt,
      },
    });
    
    res.json({
      success: true,
      message: 'Payment confirmed',
      subscription: {
        id: subscription.id,
        expiresAt: subscription.expiresAt,
      },
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

/**
 * 检查订阅状态
 * GET /api/payment/status
 */
router.get('/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionTier: true,
        subscriptionExpiresAt: true,
      },
    });
    
    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: SubscriptionStatus.active,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    const isActive = user?.subscriptionTier !== 'free' && 
      user?.subscriptionExpiresAt && 
      new Date(user.subscriptionExpiresAt) > new Date();
    
    res.json({
      isSubscribed: isActive,
      tier: user?.subscriptionTier,
      expiresAt: user?.subscriptionExpiresAt,
      subscription: activeSubscription,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check subscription status' });
  }
});

/**
 * 支付回调 Webhook
 * POST /api/payment/webhook/:method
 */
router.post('/webhook/:method', async (req: Request, res: Response) => {
  const { method } = req.params;
  
  // TODO: 验证签名，处理支付回调
  console.log(`Webhook received for ${method}:`, req.body);
  
  res.json({ received: true });
});

export default router;