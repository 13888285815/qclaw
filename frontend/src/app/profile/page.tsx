'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { ArrowLeft, User, Mail, Calendar, Crown, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout, isSubscribed } = useAuthStore();
  
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => userApi.getSubscription(),
    enabled: !!user,
  });
  
  const subscription = subscriptionData?.data;
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航 */}
      <nav className="bg-white shadow-sm">
        <div className="container-responsive py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
              <ArrowLeft className="w-5 h-5" />
              返回
            </Link>
            <h1 className="text-lg font-semibold">个人中心</h1>
            <div className="w-20" />
          </div>
        </div>
      </nav>
      
      <main className="container-responsive py-8">
        {/* 用户信息卡片 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-primary-500" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.name || '未设置昵称'}</h2>
              <div className="flex items-center gap-2 text-gray-500">
                <Mail className="w-4 h-4" />
                {user?.email}
              </div>
            </div>
          </div>
          
          {/* 订阅状态 */}
          <div className={`p-4 rounded-lg ${
            isSubscribed ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className={`w-6 h-6 ${isSubscribed ? 'text-green-500' : 'text-gray-400'}`} />
                <div>
                  <p className="font-medium">
                    {isSubscribed ? '已订阅会员' : '免费用户'}
                  </p>
                  {isSubscribed && subscription?.current?.expiresAt && (
                    <p className="text-sm text-gray-500">
                      有效期至: {new Date(subscription.current.expiresAt).toLocaleDateString('zh-CN')}
                    </p>
                  )}
                </div>
              </div>
              {!isSubscribed && (
                <Link href="/subscribe" className="btn btn-primary text-sm">
                  立即订阅
                </Link>
              )}
            </div>
          </div>
        </div>
        
        {/* 订阅历史 */}
        {subscription?.history?.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="font-semibold mb-4">订阅历史</h3>
            <div className="space-y-3">
              {subscription.history.map((sub: any) => (
                <div key={sub.id} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div>
                    <p className="font-medium">{sub.plan === 'monthly_9_9' ? '月度订阅' : '年度订阅'}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(sub.startedAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    sub.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {sub.status === 'active' ? '有效' : '已过期'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* 退出登录 */}
        <button
          onClick={() => {
            logout();
            window.location.href = '/';
          }}
          className="w-full bg-white rounded-xl shadow-lg p-4 flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 transition"
        >
          <LogOut className="w-5 h-5" />
          退出登录
        </button>
      </main>
    </div>
  );
}