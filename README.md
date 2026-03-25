# 新闻订阅系统 - 完整项目

## 📋 项目概述

一个完整的新闻订阅平台，包含：
- 📰 每日热点新闻自动抓取与发布
- 💳 多渠道支付订阅系统（9.9元/月）
- 🎥 全球Top10视频聚合播放
- 👥 多端适配（PC/移动/Android/iOS）
- 🔄 内容管理与溯源召回

## 🚀 快速开始

### 方式一：Docker 一键启动
```bash
# 克隆项目
git clone https://github.com/13888285815/qclaw.git
cd qclaw/news-subscription-agent

# 复制环境变量
cp .env.example .env
# 编辑 .env 填入必要的配置

# 启动所有服务
docker-compose up -d

# 初始化数据库
docker-compose exec backend npx prisma migrate dev
```

### 方式二：本地开发
```bash
# 1. 安装数据库 (PostgreSQL + Redis)
# 2. 启动后端
cd backend
pnpm install
npx prisma migrate dev
pnpm dev

# 3. 启动前端 (新终端)
cd frontend
pnpm install
pnpm dev
```

## 📁 项目结构

```
news-subscription-agent/
├── backend/          # 后端服务 (Express + TypeScript)
├── frontend/         # 前端应用 (Next.js 14)
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔧 核心功能

### 新闻系统
- RSS 自动抓取 (Reuters, BBC, TechCrunch 等)
- API 集成 (NewsAPI)
- 内容去重
- 分类管理
- 撤回/下架/溯源

### 支付系统
- 微信支付 (沙箱/生产)
- 支付宝 (沙箱/生产)
- Stripe 国际支付
- 模拟支付 (开发测试)

### 视频系统
- YouTube Trending 抓取
- Bilibili 热门视频
- 自适应播放器
- 画中画/全屏/横竖屏

### 用户系统
- 注册/登录/找回密码
- JWT 认证
- 订阅管理
- 访问控制

## ⚠️ 重要说明

### 支付合规
正式使用需要：
- 《支付业务许可证》（跨境支付）
- 微信支付商户号（企业资质）
- 支付宝商户号（企业资质）
- ICP备案 + 公安备案

**开发阶段使用模拟支付进行测试**

### 新闻版权
- 优先使用 RSS/API 数据源
- 只显示摘要，完整内容链接原文
- 明确标注新闻来源
- 遵守 robots.txt

## 📄 许可证

MIT License