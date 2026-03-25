'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { paymentApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { ArrowLeft, Check, CreditCard, Smartphone, Globe } from 'lucide-react';

const plans = [
  {
    id: 'monthly_9_9',
    name: '月度订阅',
    price: 9.9,
    currency: 'CNY',
    duration: '1个月',
    features: ['解锁全部新闻', '观看完整视频', '无广告体验', '优先客服'],
    popular: false,
  },
  {
    id: 'yearly_99',
    name: '年度订阅',
    price: 99,
    currency: 'CNY',
    duration: '12个月',
    features: ['解锁全部新闻', '观看完整视频', '无广告体验', '优先客服', '节省17%'],
    popular: true,
  },
];

const paymentMethods = [
  { id: 'wechat', name: '微信支付', icon: Smartphone, color: 'bg-green-500' },
  { id: 'alipay', name: '支付宝', icon: CreditCard, color: 'bg-blue-500' },
  { id: 'stripe', name: '信用卡', icon: Globe, color: 'bg-purple-500' },
  { id: 'mock', name: '模拟支付（测试）', icon: CreditCard, color: 'bg-gray-500' },
];

export default function SubscribePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState('monthly_9_9');
  const [selectedMethod, setSelectedMethod] = useState('mock');
  const [showPayment, setShowPayment] = useState(false);
  
  const { data: methodsData } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => paymentApi.getMethods(),
  });
  
  const subscribeMutation = useMutation({
    mutationFn: () => paymentApi.subscribe({
      plan: selectedPlan,
      method: selectedMethod,
    }),
    onSuccess: (response) => {
      if (selectedMethod === 'mock') {
        // 模拟支付直接跳转确认
        router.push(`/payment/confirm?id=${response.data.payment.paymentId}`);
      } else {
        // 其他支付方式显示二维码或跳转
        setShowPayment(true);
      }
    },
  });
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">请先登录</h1>
          <p className="text-gray-600 mb-6">订阅需要登录账户</p>
          <Link href="/login" className="btn btn-primary">
            去登录
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航 */}
      <nav className="bg-white shadow-sm">
        <div className="container-responsive py-4">
          <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
            <ArrowLeft className="w-5 h-5" />
            返回
          </Link>
        </div>
      </nav>
      
      <main className="container-responsive py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4">选择您的订阅计划</h1>
          <p className="text-gray-600">解锁全部内容，享受无广告阅读体验</p>
        </div>
        
        {/* 计划选择 */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative bg-white rounded-xl p-6 cursor-pointer transition-all ${
                selectedPlan === plan.id
                  ? 'ring-2 ring-primary-500 shadow-lg'
                  : 'border border-gray-200 hover:border-primary-300'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-500 text-white text-xs px-3 py-1 rounded-full">
                  最受欢迎
                </span>
              )}
              
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">¥{plan.price}</span>
                  <span className="text-gray-500">/{plan.duration}</span>
                </div>
              </div>
              
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-gray-600">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <div className={`w-full py-3 rounded-lg font-medium text-center transition ${
                selectedPlan === plan.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {selectedPlan === plan.id ? '已选择' : '选择'}
              </div>
            </div>
          ))}
        </div>
        
        {/* 支付方式 */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">选择支付方式</h2>
          <div className="space-y-3 mb-8">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => setSelectedMethod(method.id)}
                className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer transition ${
                  selectedMethod === method.id
                    ? 'bg-primary-50 border-2 border-primary-500'
                    : 'bg-white border-2 border-transparent hover:bg-gray-50'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white ${method.color}`}>
                  <method.icon className="w-6 h-6" />
                </div>
                <span className="flex-1 font-medium">{method.name}</span>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  selectedMethod === method.id
                    ? 'border-primary-500 bg-primary-500'
                    : 'border-gray-300'
                }`}>
                  {selectedMethod === method.id && (
                    <Check className="w-4 h-4 text-white" />
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* 支付按钮 */}
          <button
            onClick={() => subscribeMutation.mutate()}
            disabled={subscribeMutation.isPending}
            className="w-full btn btn-primary py-4 text-lg disabled:opacity-50"
          >
            {subscribeMutation.isPending ? '处理中...' : `立即支付 ¥${plans.find(p => p.id === selectedPlan)?.price}`}
          </button>
          
          <p className="text-center text-gray-500 text-sm mt-4">
            支付即表示您同意我们的服务条款
          </p>
        </div>
      </main>
    </div>
  );
}