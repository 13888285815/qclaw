'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { paymentApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { CheckCircle, Loader2, ArrowLeft } from 'lucide-react';

export default function PaymentConfirmPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { updateSubscription } = useAuthStore();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [countdown, setCountdown] = useState(3);
  
  const paymentId = searchParams.get('id');
  
  const confirmMutation = useMutation({
    mutationFn: () => paymentApi.confirm(paymentId!),
    onSuccess: (response) => {
      const { subscription } = response.data;
      updateSubscription('monthly', subscription.expiresAt);
      setStatus('success');
      
      // 倒计时跳转
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            router.push('/');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    onError: () => {
      setStatus('error');
    },
  });
  
  useEffect(() => {
    if (paymentId) {
      confirmMutation.mutate();
    }
  }, [paymentId]);
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="p-4">
        <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
          <ArrowLeft className="w-5 h-5" />
          返回首页
        </Link>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-12 text-center max-w-md w-full">
          {status === 'loading' && (
            <>
              <Loader2 className="w-16 h-16 text-primary-500 animate-spin mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">正在确认支付...</h1>
              <p className="text-gray-600">请稍候，我们正在处理您的订单</p>
            </>
          )}
          
          {status === 'success' && (
            <>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">支付成功！</h1>
              <p className="text-gray-600 mb-6">
                感谢您的订阅，您现在可以访问全部内容了
              </p>
              <p className="text-sm text-gray-500">
                {countdown}秒后自动跳转...
              </p>
              <Link 
                href="/"
                className="btn btn-primary mt-4 inline-block"
              >
                立即浏览
              </Link>
            </>
          )}
          
          {status === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-red-500 text-3xl">✕</span>
              </div>
              <h1 className="text-2xl font-bold mb-2">支付失败</h1>
              <p className="text-gray-600 mb-6">
                抱歉，支付处理过程中出现了问题
              </p>
              <Link 
                href="/subscribe"
                className="btn btn-primary inline-block"
              >
                重新尝试
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}