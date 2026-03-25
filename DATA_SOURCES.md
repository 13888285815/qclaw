# 新闻和视频数据源说明

## 📰 新闻数据源

### 数据来源原则
✅ **只使用无需登录的公开 RSS 源**
❌ **不使用需要 API Key 的付费服务**
❌ **不使用需要登录的受限内容**

### 已配置的新闻源

#### 国际新闻
| 来源 | 类型 | 说明 |
|------|------|------|
| BBC World | RSS | 公开 RSS，无需登录 |
| Reuters | RSS | 公开 RSS，无需登录 |
| Al Jazeera | RSS | 公开 RSS，无需登录 |
| France 24 | RSS | 公开 RSS，无需登录 |
| DW News | RSS | 公开 RSS，无需登录 |

#### 科技新闻
| 来源 | 类型 | 说明 |
|------|------|------|
| TechCrunch | RSS | 公开 RSS，无需登录 |
| The Verge | RSS | 公开 RSS，无需登录 |
| Wired | RSS | 公开 RSS，无需登录 |
| Ars Technica | RSS | 公开 RSS，无需登录 |
| Engadget | RSS | 公开 RSS，无需登录 |
| CNET News | RSS | 公开 RSS，无需登录 |

#### 财经新闻
| 来源 | 类型 | 说明 |
|------|------|------|
| MarketWatch | RSS | 公开 RSS，无需登录 |
| Financial Times | RSS | 公开 RSS，无需登录 |
| CNBC | RSS | 公开 RSS，无需登录 |
| Forbes | RSS | 公开 RSS，无需登录 |

#### 综合新闻
| 来源 | 类型 | 说明 |
|------|------|------|
| CNN | RSS | 公开 RSS，无需登录 |
| NPR | RSS | 公开 RSS，无需登录 |
| ABC News | RSS | 公开 RSS，无需登录 |
| The Guardian | RSS | 公开 RSS，无需登录 |
| Washington Post | RSS | 公开 RSS，无需登录 |

#### 科学新闻
| 来源 | 类型 | 说明 |
|------|------|------|
| Nature | RSS | 公开 RSS，无需登录 |
| Science Magazine | RSS | 公开 RSS，无需登录 |
| New Scientist | RSS | 公开 RSS，无需登录 |

---

## 🎥 视频数据源

### 数据来源原则
✅ **只使用公开 API 或嵌入播放器**
✅ **视频播放使用官方嵌入，无需登录**
❌ **不使用需要登录才能观看的视频**

### 已配置的视频源

#### Bilibili (哔哩哔哩)
- **API**: `https://api.bilibili.com/x/web-interface/ranking/v2`
- **说明**: 公开 API，无需登录即可获取热门视频列表
- **播放器**: 官方嵌入播放器 `https://player.bilibili.com/player.html`
- **特点**: 
  - 无需登录即可播放大部分视频
  - 自动适配移动端和桌面端
  - 支持弹幕开关控制

#### YouTube
- **API**: `https://www.googleapis.com/youtube/v3/videos`
- **说明**: 需要 API Key（可选配置）
- **播放器**: 官方嵌入播放器 `https://www.youtube.com/embed/`
- **特点**:
  - 嵌入播放器无需登录
  - 部分视频可能有地区限制
  - API Key 可在 Google Cloud Console 免费获取

---

## ⚙️ 环境变量配置

### 必需（无需配置即可运行）
无需任何 API Key 即可运行基础功能

### 可选（增强功能）
```bash
# YouTube API Key（可选）
YOUTUBE_API_KEY=your_youtube_api_key

# 如果不配置，将只使用 Bilibili 视频源
```

---

## 🔄 数据更新频率

### 新闻
- **自动更新**: 每小时抓取一次
- **手动触发**: 通过管理后台或 API

### 视频
- **自动更新**: 每天凌晨抓取一次
- **手动触发**: 通过管理后台或 API

---

## 🛡️ 合规说明

### RSS 使用规范
1. **遵守 robots.txt**: 尊重网站的爬取规则
2. **合理频率**: 每小时最多抓取一次，避免频繁请求
3. **来源标注**: 所有新闻明确标注来源
4. **链接原文**: 完整内容链接到原文，不存储全文

### 视频使用规范
1. **官方嵌入**: 使用平台官方嵌入播放器
2. **版权尊重**: 不下载或存储视频文件
3. **访问控制**: 订阅用户通过嵌入播放器观看，不绕过平台限制

---

## 📝 添加新数据源

### 添加 RSS 新闻源
编辑 `backend/src/news/crawler.ts`:

```typescript
export const NEWS_SOURCES = {
  yourCategory: [
    {
      name: 'Source Name',
      url: 'https://example.com/feed.xml',
      type: 'rss',
      category: '分类名',
      description: '描述',
    },
  ],
};
```

### 添加视频源
编辑 `backend/src/video/aggregator.ts`:

```typescript
async fetchYourSource(maxResults: number = 10) {
  // 实现抓取逻辑
  // 确保使用公开 API，无需登录
}
```

---

## 🔍 数据源健康检查

运行健康检查命令：

```bash
# 检查新闻源
cd backend
npx tsx src/scripts/health-check-news.ts

# 检查视频源
npx tsx src/scripts/health-check-video.ts
```

---

**注意**: 所有数据源均为公开可访问，无需登录或付费。如有数据源失效，请提交 Issue 或 PR 更新。