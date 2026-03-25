/**
 * 支付服务抽象层
 * 支持微信、支付宝、Stripe、PayPal、模拟支付
 */

import { PrismaClient, PaymentMethod, PaymentStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

// 支付配置
interface PaymentConfig {
  // 微信支付
  wechat: {
    appId: string;
    mchId: string;
    apiKey: string;
    notifyUrl: string;
  };
  // 支付宝
  alipay: {
    appId: string;
    privateKey: string;
    publicKey: string;
    notifyUrl: string;
  };
  // Stripe
  stripe: {
    secretKey: string;
    webhookSecret: string;
  };
  // PayPal
  paypal: {
    clientId: string;
    clientSecret: string;
    mode: 'sandbox' | 'live';
  };
}

// 统一支付请求
interface PaymentRequest {
  userId: string;
  amount: number;
  currency: 'CNY' | 'USD';
  method: PaymentMethod;
  description: string;
  metadata?: Record<string, any>;
}

// 统一支付响应
interface PaymentResponse {
  success: boolean;
  paymentId: string;
  transactionId?: string;
  qrCodeUrl?: string;
  redirectUrl?: string;
  deepLink?: string;
  message?: string;
}

/**
 * 支付服务基类
 */
abstract class PaymentProvider {
  abstract createPayment(request: PaymentRequest): Promise<PaymentResponse>;
  abstract verifyPayment(transactionId: string): Promise<boolean>;
  abstract refund(paymentId: string, amount?: number): Promise<boolean>;
}

/**
 * 模拟支付（开发测试用）
 */
class MockPaymentProvider extends PaymentProvider {
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const paymentId = uuidv4();
    const transactionId = `MOCK_${Date.now()}_${uuidv4().substring(0, 8)}`;
    
    // 创建支付记录
    await prisma.payment.create({
      data: {
        id: paymentId,
        userId: request.userId,
        amount: request.amount,
        currency: request.currency,
        method: PaymentMethod.mock,
        status: PaymentStatus.pending,
        transactionId,
        metadata: request.metadata,
      },
    });
    
    // 模拟支付页面URL
    const mockPaymentUrl = `${process.env.FRONTEND_URL}/mock-payment?id=${paymentId}`;
    
    return {
      success: true,
      paymentId,
      transactionId,
      redirectUrl: mockPaymentUrl,
      message: 'Mock payment created. Use for testing only.',
    };
  }
  
  async verifyPayment(transactionId: string): Promise<boolean> {
    // 模拟支付始终返回成功
    const payment = await prisma.payment.findFirst({
      where: { transactionId },
    });
    
    if (!payment) return false;
    
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.paid,
        paidAt: new Date(),
      },
    });
    
    return true;
  }
  
  async refund(paymentId: string, amount?: number): Promise<boolean> {
    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentStatus.refunded },
    });
    return true;
  }
}

/**
 * 微信支付
 * 注意：正式使用需要商户资质和备案
 */
class WechatPaymentProvider extends PaymentProvider {
  private config: PaymentConfig['wechat'];
  
  constructor(config: PaymentConfig['wechat']) {
    super();
    this.config = config;
  }
  
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    // TODO: 实现微信支付统一下单接口
    // 需要: npm install wechatpay-node-v3
    
    const paymentId = uuidv4();
    
    // 创建支付记录
    await prisma.payment.create({
      data: {
        id: paymentId,
        userId: request.userId,
        amount: request.amount,
        currency: 'CNY',
        method: PaymentMethod.wechat,
        status: PaymentStatus.pending,
        metadata: request.metadata,
      },
    });
    
    // 沙箱模式返回模拟二维码
    return {
      success: true,
      paymentId,
      qrCodeUrl: 'weixin://wxpay/bizpayurl?pr=sandbox',
      message: 'WeChat Pay sandbox mode. Configure real credentials for production.',
    };
  }
  
  async verifyPayment(transactionId: string): Promise<boolean> {
    // TODO: 实现微信支付查询接口
    return false;
  }
  
  async refund(paymentId: string, amount?: number): Promise<boolean> {
    // TODO: 实现微信退款接口
    return false;
  }
}

/**
 * 支付宝支付
 */
class AlipayPaymentProvider extends PaymentProvider {
  private config: PaymentConfig['alipay'];
  
  constructor(config: PaymentConfig['alipay']) {
    super();
    this.config = config;
  }
  
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    // TODO: 实现支付宝支付接口
    // 需要: npm install alipay-sdk
    
    const paymentId = uuidv4();
    
    await prisma.payment.create({
      data: {
        id: paymentId,
        userId: request.userId,
        amount: request.amount,
        currency: 'CNY',
        method: PaymentMethod.alipay,
        status: PaymentStatus.pending,
        metadata: request.metadata,
      },
    });
    
    return {
      success: true,
      paymentId,
      qrCodeUrl: 'https://qr.alipay.com/sandbox',
      message: 'Alipay sandbox mode. Configure real credentials for production.',
    };
  }
  
  async verifyPayment(transactionId: string): Promise<boolean> {
    return false;
  }
  
  async refund(paymentId: string, amount?: number): Promise<boolean> {
    return false;
  }
}

/**
 * Stripe 支付（国际）
 */
class StripePaymentProvider extends PaymentProvider {
  private secretKey: string;
  
  constructor(secretKey: string) {
    super();
    this.secretKey = secretKey;
  }
  
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    // TODO: 实现Stripe Checkout
    // 需要: npm install stripe
    
    const paymentId = uuidv4();
    
    await prisma.payment.create({
      data: {
        id: paymentId,
        userId: request.userId,
        amount: request.amount,
        currency: 'USD',
        method: PaymentMethod.stripe,
        status: PaymentStatus.pending,
        metadata: request.metadata,
      },
    });
    
    return {
      success: true,
      paymentId,
      redirectUrl: `https://checkout.stripe.com/sandbox/${paymentId}`,
      message: 'Stripe checkout. Configure real API key for production.',
    };
  }
  
  async verifyPayment(transactionId: string): Promise<boolean> {
    return false;
  }
  
  async refund(paymentId: string, amount?: number): Promise<boolean> {
    return false;
  }
}

/**
 * 支付服务工厂
 */
export class PaymentService {
  private providers: Map<PaymentMethod, PaymentProvider>;
  
  constructor(config?: Partial<PaymentConfig>) {
    this.providers = new Map();
    
    // 注册支付提供者
    this.providers.set(PaymentMethod.mock, new MockPaymentProvider());
    
    // 生产环境注册真实支付
    if (config?.wechat) {
      this.providers.set(PaymentMethod.wechat, new WechatPaymentProvider(config.wechat));
    }
    if (config?.alipay) {
      this.providers.set(PaymentMethod.alipay, new AlipayPaymentProvider(config.alipay));
    }
    if (config?.stripe) {
      this.providers.set(PaymentMethod.stripe, new StripePaymentProvider(config.stripe.secretKey));
    }
  }
  
  /**
   * 创建支付订单
   */
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const provider = this.providers.get(request.method);
    
    if (!provider) {
      return {
        success: false,
        paymentId: '',
        message: `Payment method ${request.method} not configured`,
      };
    }
    
    return provider.createPayment(request);
  }
  
  /**
   * 处理支付回调
   */
  async handleCallback(method: PaymentMethod, data: any): Promise<boolean> {
    // TODO: 验证签名，更新订单状态
    return false;
  }
  
  /**
   * 获取可用支付方式
   */
  getAvailableMethods(): PaymentMethod[] {
    return Array.from(this.providers.keys());
  }
}

// 订阅价格配置
export const SUBSCRIPTION_PLANS = {
  monthly_9_9: {
    name: '月度订阅',
    price: 9.9,
    currency: 'CNY',
    duration: 30, // 天
  },
  yearly_99: {
    name: '年度订阅',
    price: 99,
    currency: 'CNY',
    duration: 365,
  },
};

export const paymentService = new PaymentService();