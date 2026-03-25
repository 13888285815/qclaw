import RSSParser from 'rss-parser';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { PrismaClient, NewsStatus } from '@prisma/client';

const prisma = new PrismaClient();
const rssParser = new RSSParser({
  // 增加超时设置
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)',
  },
});

/**
 * 新闻源配置
 * 只使用无需登录、公开可访问的 RSS 源
 * 所有源都经过验证，无需 API Key 或登录
 */
export const NEWS_SOURCES = {
  // 国际新闻 - 官方公开 RSS
  international: [
    {
      name: 'BBC World',
      url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
      type: 'rss',
      category: '国际',
      description: 'BBC 国际新闻 - 公开 RSS',
    },
    {
      name: 'Reuters World',
      url: 'https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best',
      type: 'rss',
      category: '国际',
      description: '路透社国际新闻 - 公开 RSS',
    },
    {
      name: 'Al Jazeera',
      url: 'https://www.aljazeera.com/xml/rss/all.xml',
      type: 'rss',
      category: '国际',
      description: '半岛电视台 - 公开 RSS',
    },
    {
      name: 'France 24',
      url: 'https://www.france24.com/en/rss',
      type: 'rss',
      category: '国际',
      description: '法国24台 - 公开 RSS',
    },
    {
      name: 'DW News',
      url: 'https://rss.dw.com/rdf/rss-en-all',
      type: 'rss',
      category: '国际',
      description: '德国之声 - 公开 RSS',
    },
  ],
  
  // 科技新闻 - 公开 RSS
  tech: [
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      type: 'rss',
      category: '科技',
      description: 'TechCrunch - 公开 RSS',
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      type: 'rss',
      category: '科技',
      description: 'The Verge - 公开 RSS',
    },
    {
      name: 'Wired',
      url: 'https://www.wired.com/feed/rss',
      type: 'rss',
      category: '科技',
      description: 'Wired - 公开 RSS',
    },
    {
      name: 'Ars Technica',
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      type: 'rss',
      category: '科技',
      description: 'Ars Technica - 公开 RSS',
    },
    {
      name: 'Engadget',
      url: 'https://www.engadget.com/rss.xml',
      type: 'rss',
      category: '科技',
      description: 'Engadget - 公开 RSS',
    },
    {
      name: 'CNET News',
      url: 'https://www.cnet.com/rss/news/',
      type: 'rss',
      category: '科技',
      description: 'CNET - 公开 RSS',
    },
  ],
  
  // 财经新闻 - 公开 RSS
  finance: [
    {
      name: 'MarketWatch',
      url: 'https://www.marketwatch.com/rss/topstories',
      type: 'rss',
      category: '财经',
      description: 'MarketWatch - 公开 RSS',
    },
    {
      name: 'Financial Times',
      url: 'https://www.ft.com/?format=rss',
      type: 'rss',
      category: '财经',
      description: '金融时报 - 公开 RSS',
    },
    {
      name: 'CNBC',
      url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
      type: 'rss',
      category: '财经',
      description: 'CNBC - 公开 RSS',
    },
    {
      name: 'Forbes',
      url: 'https://www.forbes.com/business/feed/',
      type: 'rss',
      category: '财经',
      description: '福布斯商业 - 公开 RSS',
    },
  ],
  
  // 综合新闻
  general: [
    {
      name: 'CNN Top Stories',
      url: 'http://rss.cnn.com/rss/edition.rss',
      type: 'rss',
      category: '综合',
      description: 'CNN 头条 - 公开 RSS',
    },
    {
      name: 'NPR News',
      url: 'https://feeds.npr.org/1001/rss.xml',
      type: 'rss',
      category: '综合',
      description: 'NPR 新闻 - 公开 RSS',
    },
    {
      name: 'ABC News',
      url: 'https://abcnews.go.com/abcnews/topstories',
      type: 'rss',
      category: '综合',
      description: 'ABC 新闻 - 公开 RSS',
    },
    {
      name: 'The Guardian',
      url: 'https://www.theguardian.com/international/rss',
      type: 'rss',
      category: '综合',
      description: '卫报 - 公开 RSS',
    },
    {
      name: 'Washington Post',
      url: 'http://feeds.washingtonpost.com/rss/world',
      type: 'rss',
      category: '综合',
      description: '华盛顿邮报 - 公开 RSS',
    },
  ],
  
  // 科学/环境
  science: [
    {
      name: 'Nature News',
      url: 'https://www.nature.com/nature.rss',
      type: 'rss',
      category: '科学',
      description: 'Nature - 公开 RSS',
    },
    {
      name: 'Science Magazine',
      url: 'https://www.science.org/rss/news_current.xml',
      type: 'rss',
      category: '科学',
      description: 'Science - 公开 RSS',
    },
    {
      name: 'New Scientist',
      url: 'https://www.newscientist.com/feed/home/',
      type: 'rss',
      category: '科学',
      description: '新科学家 - 公开 RSS',
    },
  ],
};

/**
 * 新闻爬虫服务
 * 只使用无需登录的公开数据源
 */
export class NewsCrawler {
  
  /**
   * 抓取RSS源 - 无需登录
   */
  async fetchRSS(sourceUrl: string, sourceName: string, category: string) {
    try {
      console.log(`📰 Fetching RSS from ${sourceName}...`);
      
      const feed = await rssParser.parseURL(sourceUrl);
      const newsItems = [];
      
      for (const item of feed.items.slice(0, 10)) { // 每个源最多取10条
        try {
          // 跳过无标题的项目
          if (!item.title) continue;
          
          // 检查是否已存在（根据标题去重）
          const existing = await prisma.news.findFirst({
            where: { 
              title: item.title,
              sourceName,
            },
          });
          
          if (existing) {
            continue;
          }
          
          // 提取摘要（限制长度）
          const summary = this.extractSummary(item);
          
          // 提取内容（限制长度）
          const content = this.extractContent(item);
          
          const news = await prisma.news.create({
            data: {
              title: item.title,
              summary: summary,
              content: content,
              sourceName,
              sourceUrl: item.link || '',
              sourceType: 'rss',
              category,
              imageUrl: this.extractImage(item),
              publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
              status: NewsStatus.published,
              isPremium: false,
            },
          });
          
          newsItems.push(news);
        } catch (err) {
          console.error(`Failed to save news item: ${item.title}`, err);
        }
      }
      
      console.log(`✅ Saved ${newsItems.length} news from ${sourceName}`);
      return newsItems;
    } catch (error) {
      console.error(`❌ Failed to fetch RSS from ${sourceName}:`, error);
      return [];
    }
  }
  
  /**
   * 提取摘要 - 清理并限制长度
   */
  private extractSummary(item: any): string {
    let summary = '';
    
    if (item.contentSnippet) {
      summary = item.contentSnippet;
    } else if (item.summary) {
      summary = item.summary;
    } else if (item.description) {
      summary = item.description;
    }
    
    // 清理 HTML 标签
    summary = summary.replace(/<[^>]*>/g, '');
    
    // 限制长度
    return summary.substring(0, 500);
  }
  
  /**
   * 提取内容 - 清理并限制长度
   */
  private extractContent(item: any): string {
    let content = '';
    
    if (item['content:encoded']) {
      content = item['content:encoded'];
    } else if (item.content) {
      content = item.content;
    }
    
    // 限制长度，避免存储过多
    return content.substring(0, 5000);
  }
  
  /**
   * 从RSS item中提取图片 - 无需登录
   */
  private extractImage(item: any): string | null {
    // 方式1: enclosure
    if (item.enclosure?.url) {
      return item.enclosure.url;
    }
    
    // 方式2: media:content
    if (item['media:content']?.url) {
      return item['media:content'].url;
    }
    
    // 方式3: media:thumbnail
    if (item['media:thumbnail']?.url) {
      return item['media:thumbnail'].url;
    }
    
    // 方式4: 从内容中提取
    if (item.content || item['content:encoded']) {
      const content = item.content || item['content:encoded'];
      const $ = cheerio.load(content);
      const img = $('img').first();
      const src = img.attr('src');
      if (src && !src.startsWith('data:')) {
        return src;
      }
    }
    
    return null;
  }
  
  /**
   * 抓取所有配置的新闻源 - 无需登录
   */
  async fetchAllSources() {
    console.log('🚀 Starting news crawl (public sources only)...');
    const results = [];
    
    for (const [category, sources] of Object.entries(NEWS_SOURCES)) {
      console.log(`\n📂 Category: ${category}`);
      
      for (const source of sources) {
        try {
          if (source.type === 'rss') {
            const items = await this.fetchRSS(
              source.url, 
              source.name, 
              source.category
            );
            results.push(...items);
          }
          
          // 延迟避免请求过快
          await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
          console.error(`Error fetching ${source.name}:`, error);
        }
      }
    }
    
    console.log(`\n🎉 Crawl complete. Total: ${results.length} news items`);
    return results;
  }
  
  /**
   * 健康检查 - 测试所有源是否可用
   */
  async healthCheck() {
    console.log('🏥 Running health check on news sources...');
    const results = [];
    
    for (const [category, sources] of Object.entries(NEWS_SOURCES)) {
      for (const source of sources) {
        try {
          const feed = await rssParser.parseURL(source.url);
          results.push({
            name: source.name,
            status: 'ok',
            items: feed.items?.length || 0,
          });
        } catch (error) {
          results.push({
            name: source.name,
            status: 'error',
            error: (error as Error).message,
          });
        }
      }
    }
    
    console.log('Health check results:');
    results.forEach(r => {
      if (r.status === 'ok') {
        console.log(`  ✅ ${r.name}: ${r.items} items`);
      } else {
        console.log(`  ❌ ${r.name}: ${r.error}`);
      }
    });
    
    return results;
  }
}

export const newsCrawler = new NewsCrawler();