# 🌍 IP-Based Multi-Language System

## 功能概述

根据访客 IP 自动匹配语言版本（中/英/日/德/阿），支持：

- 🌐 **IP 自动检测** - 根据访客地理位置自动切换语言
- 🎯 **手动切换** - 用户可随时切换语言，首选自动保存
- 📱 **响应式设计** - 支持 RTL（阿拉伯语）布局自动适配
- ⚡ **快速加载** - 本地 JSON 翻译，无额外请求
- 🔒 **隐私保护** - 仅使用国家代码，不追踪用户

## 支持的语言

| 语言 | 代码 | 地区覆盖 | 方向 |
|------|------|---------|------|
| 🇇�🇳 中文 | `zh` | 中国、香港、台湾、新加坡 | LTR |
| 🇺🇸 English | `en` | 美国、英国、澳大利亚、加拿大等 | LTR |
| 🇯🇵 日本語 | `ja` | 日本 | LTR |
| 🇩🇪 Deutsch | `de` | 德国、奥地利、瑞士、比利时等 | LTR |
| 🇸🇦 العربية | `ar` | 阿拉伯国家联盟所有22个国家 | **RTL** |

## 国家覆盖

### 中文 (zh)
- 🇨🇳 中国大陆 (CN)
- 🇭🇰 香港 (HK)
- 🇹🇼 台湾 (TW)
- 🇲🇴 澳门 (MO)
- 🇸🇬 新加坡 (SG)

### 日语 (ja)
- 🇯🇵 日本 (JP)

### 德语 (de)
- 🇩🇪 德国 (DE)
- 🇦🇹 奥地利 (AT)
- 🇨🇭 瑞士 (CH)
- 🇱🇮 列支敦士登 (LI)
- 🇱🇺 卢森堡 (LU)
- 🇧🇪 比利时 (BE)

### 阿拉伯语 (ar)
- 🇸🇦 沙特阿拉伯 (SA)
- 🇦🇪 阿联酋 (AE)
- 🇪🇬 埃及 (EG)
- 🇮🇶 伊拉克 (IQ)
- 🇰🇼 科威特 (KW)
- 🇶🇦 卡塔尔 (QA)
- 🇧🇭 巴林 (BH)
- 🇴🇲 阿曼 (OM)
- 🇾🇪 也门 (YE)
- 🇯🇴 约旦 (JO)
- 🇱🇧 黎巴嫩 (LB)
- 🇸🇾 叙利亚 (SY)
- 🇱🇾 利比亚 (LY)
- 🇹🇳 突尼斯 (TN)
- 🇩🇿 阿尔及利亚 (DZ)
- 🇲🇦 摩洛哥 (MA)
- 🇸🇩 苏丹 (SD)
- 🇲🇷 毛里塔尼亚 (MR)
- 🇸🇴 索马里 (SO)
- 🇩🇯 吉布提 (DJ)
- 🇰🇲 科摩罗 (KM)
- 🇵🇸 巴勒斯坦 (PS)

## 使用方法

### 1. 在组件中使用翻译

```tsx
'use client';

import { useLanguage } from '@/hooks/useLanguage';

export default function MyComponent() {
  const { t, language, setLanguage } = useLanguage();
  
  return (
    <div>
      <h1>{t('home.title')}</h1>
      <p>{t('home.subtitle')}</p>
      <button onClick={() => setLanguage('en')}>
        {t('common.login')}
      </button>
    </div>
  );
}
```

### 2. 语言切换组件

```tsx
import LanguageSwitcher from '@/components/LanguageSwitcher';

// 三种变体
<LanguageSwitcher variant="flags" />      // 🇺🇸 🇯🇵 🇩🇪 🇨🇳 🇸🇦
<LanguageSwitcher variant="dropdown" />   // 下拉菜单
<LanguageSwitcher variant="inline" />     // 横向按钮
```

### 3. API 接口

```
GET /api/geo/detect
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "ip": "203.0.113.1",
    "country": "JP",
    "countryName": "Japan",
    "language": "ja",
    "languageName": "日本語",
    "isLocal": false
  }
}
```

### 4. 添加新语言

1. 在 `frontend/src/locales/` 创建新的 JSON 文件
2. 在 `lib/i18n.ts` 中添加语言配置
3. 在 API 路由中添加国家映射

```tsx
// lib/i18n.ts
export const languages = {
  // ... 现有语言
  fr: { name: 'Français', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
};
```

## 翻译文件结构

```json
{
  "common": {
    "home": "首页",
    "news": "新闻"
  },
  "home": {
    "title": "新闻订阅平台",
    "subtitle": "汇聚全球资讯"
  },
  "subscribe": {
    "title": "选择订阅计划"
  }
}
```

## RTL 支持

阿拉伯语自动启用 RTL 布局：

```tsx
// 自动获取方向
const { direction } = useLanguage();
// direction === 'rtl' for Arabic

<div dir={direction}>
  {/* 内容自动从右到左排列 */}
</div>
```

## 浏览器测试

打开 `/demo` 页面查看完整的语言检测演示：

```
http://localhost:3000/demo
```

## 技术架构

```
frontend/
├── src/
│   ├── locales/          # 翻译 JSON 文件
│   │   ├── zh.json
│   │   ├── en.json
│   │   ├── ja.json
│   │   ├── de.json
│   │   └── ar.json
│   ├── lib/
│   │   └── i18n.ts      # i18n 核心逻辑
│   ├── hooks/
│   │   └── useLanguage.tsx  # React Context
│   └── components/
│       └── LanguageSwitcher.tsx  # 切换组件
└── api/
    └── geo/
        └── detect/      # IP 检测 API
```

## IP 检测服务

使用免费的 [ip-api.com](http://ip-api.com) 服务：

- ✅ 免费
- ✅ 无需 API Key
- ✅ 支持批量查询
- ⚠️ 有速率限制（45请求/分钟）

生产环境建议：
- [MaxMind GeoIP2](https://www.maxmind.com/)
- [IP2Location](https://www.ip2location.com/)
- 自建 IP 数据库

## 下一步

- [ ] 添加更多语言（法语、西班牙语、韩语等）
- [ ] 集成 CMS 翻译管理
- [ ] 添加语言特定的 SEO 优化
- [ ] 支持用户画像语言偏好学习
