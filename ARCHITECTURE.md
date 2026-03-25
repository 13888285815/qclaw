# 系统架构设计

## 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         客户端层                                  │
├─────────────┬─────────────┬─────────────┬─────────────────────────┤
│   Web App   │  Android    │    iOS      │     H5/PWA              │
│  (Next.js)  │ (React Nat) │ (React Nat) │   (响应式适配)           │
└──────┬──────┴──────┬──────┴──────┬──────┴───────────┬─────────────┘
       │             │             │                  │
       └─────────────┴─────────────┴──────────────────┘
                            │
                    ┌───────▼───────┐
                    │   API Gateway  │
                    │   (Kong/Nginx) │
                    └───────┬───────┘
                            │
       ┌────────────────────┼────────────────────┐
       │                    │                    │
┌──────▼──────┐    ┌────────▼───────┐   ┌──────▼──────┐
│ 新闻服务     │    │  用户服务       │   │  支付服务    │
│ News Service│    │  User Service  │   │ Pay Service │
└──────┬──────┘    └────────┬───────┘   └──────┬──────┘
       │                    │                  │
       │    ┌───────────────┼──────────────────┤
       │    │               │                  │
┌──────▼────▼─────┐  ┌──────▼──────┐   ┌───────▼──────┐
│ PostgreSQL      │  │   Redis     │   │ 对象存储      │
│ (用户/订阅/支付) │  │ (缓存/会话) │   │ (视频/图片)   │
└─────────────────┘  └─────────────┘   └──────────────┘
```

## 技术栈选型

### 后端
- **框架**: NestJS / Express + TypeScript
- **数据库**: PostgreSQL + Prisma ORM
- **缓存**: Redis
- **消息队列**: BullMQ (用于新闻抓取任务)
- **定时任务**: node-cron / Agenda

### 前端
- **框架**: Next.js 14 (App Router)
- **UI**: Tailwind CSS + shadcn/ui
- **状态**: Zustand
- **视频播放**: Video.js / Plyr

### 移动端
- **框架**: React Native / Flutter
- **跨平台**: 可复用API层

### 基础设施
- **CDN**: CloudFlare / 阿里云CDN
- **存储**: AWS S3 / 阿里云OSS
- **监控**: Prometheus + Grafana

## 数据模型

### 用户表 (User)
```sql
- id: UUID
- email: String (unique)
- phone: String? (中国用户)
- password_hash: String
- subscription_tier: Enum (free, monthly, yearly)
- subscription_expires_at: DateTime?
- created_at: DateTime
- updated_at: DateTime
```

### 新闻表 (News)
```sql
- id: UUID
- title: String
- summary: Text
- content: Text
- source_url: String
- source_name: String
- published_at: DateTime
- status: Enum (draft, published, withdrawn)
- is_premium: Boolean
- view_count: Integer
- created_at: DateTime
- withdrawn_at: DateTime?
- withdrawn_reason: String?
```

### 订阅表 (Subscription)
```sql
- id: UUID
- user_id: FK
- plan: Enum (monthly_9.9, yearly_99)
- status: Enum (active, expired, cancelled)
- payment_method: String
- payment_id: String
- started_at: DateTime
- expires_at: DateTime
```

### 视频表 (Video)
```sql
- id: UUID
- title: String
- description: Text
- source_platform: String (youtube, bilibili, tiktok...)
- source_url: String
- thumbnail_url: String
- duration: Integer
- rank: Integer (1-10)
- published_date: Date
- status: Enum (active, inactive)
```

## API 设计

### 公开 API
```
GET  /api/news                    # 获取新闻列表
GET  /api/news/:id                # 获取新闻详情(需订阅)
GET  /api/videos                  # 获取每日Top10视频
GET  /api/videos/:id              # 获取视频详情
```

### 用户 API
```
POST /api/auth/register           # 注册
POST /api/auth/login              # 登录
POST /api/auth/logout             # 登出
GET  /api/user/profile            # 用户信息
GET  /api/user/subscription       # 订阅状态
```

### 订阅 API
```
POST /api/subscribe/checkout      # 创建支付订单
POST /api/subscribe/webhook      # 支付回调
GET  /api/subscribe/status        # 订阅状态
```

### 管理 API
```
POST /api/admin/news              # 发布新闻
PUT  /api/admin/news/:id          # 编辑新闻
DELETE /api/admin/news/:id        # 下架新闻
POST /api/admin/news/:id/withdraw # 撤回新闻
```

## 安全设计

1. **认证**: JWT + Refresh Token
2. **授权**: RBAC (角色权限控制)
3. **加密**: 密码 bcrypt, 敏感数据 AES
4. **限流**: Redis + 令牌桶
5. **CORS**: 白名单机制
6. **WAF**: CloudFlare 防护

## 多端适配策略

### 设备检测
```typescript
interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet';
  os: 'ios' | 'android' | 'windows' | 'mac' | 'linux';
  browser: string;
  screenSize: { width: number; height: number };
}
```

### 响应式视频
```css
.video-container {
  position: relative;
  width: 100%;
  max-width: 100vw;
  aspect-ratio: 16/9;
}

@media (max-width: 768px) {
  .video-container {
    aspect-ratio: 9/16; /* 竖屏适配 */
  }
}
```

## 新闻来源配置

### 可靠新闻源（低限制）
```typescript
const NEWS_SOURCES = [
  // 官方RSS源（通常允许抓取）
  { name: 'Reuters', url: 'https://www.reutersagency.com/feed/', type: 'rss' },
  { name: 'AP News', url: 'https://feeds.apnews.com/rss/news', type: 'rss' },
  { name: 'BBC', url: 'https://feeds.bbci.co.uk/news/rss.xml', type: 'rss' },
  
  // 开放API
  { name: 'NewsAPI', url: 'https://newsapi.org/v2/', type: 'api', key: 'required' },
  { name: 'GNews', url: 'https://gnews.io/api/v4/', type: 'api', key: 'required' },
  
  // 中国官方
  { name: '新华社', url: 'http://www.xinhuanet.com/rss/', type: 'rss' },
];
```

### 版权合规策略
1. **优先使用RSS/API** - 官方提供的数据源
2. **摘要展示** - 只显示标题+摘要，完整内容链接原文
3. **来源标注** - 明确标注新闻来源
4. **robots.txt合规** - 遵守各网站的爬取规则