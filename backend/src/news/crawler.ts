import RSSParser from 'rss-parser';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { PrismaClient, NewsStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();
const rssParser = new RSSParser();

/**
 * 新闻源配置
 * 优先使用官方RSS/API，遵守版权
 */
export const NEWS_SOURCES = {
  // 国际新闻 - RSS源（通常允许抓取）
  international: [
    {
      name: 'Reuters World',
      url: 'https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best',
      type: 'rss',
      category: '国际',
    },
    {
      name: 'BBC World',
      url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
      type: 'rss',
      category: '国际',
    },
    {
      name: 'AP News',
      url: 'https://rsshub.app/apnews/topics/world-news',
      type: 'rss',
      category: '国际',
    },
  ],
  
  // 科技新闻
  tech: [
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      type: 'rss',
      category: '科技',
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      type: 'rss',
      category: '科技',
    },
    {
      name: 'Wired',
      url: 'https://www.wired.com/feed/rss',
      type: 'rss',
      category: '科技',
    },
    {
      name: 'Ars Technica',
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      type: 'rss',
      category: '科技',
    },
  ],
  
  // 财经新闻
  finance: [
    {
      name: 'Yahoo Finance',
      url: 'https://rsshub.app/yahoo/finance/news/us',
      type: 'rss',
      category: '财经',
    },
    {
      name: 'MarketWatch',
      url: 'https://www.marketwatch.com/rss/topstories',
      type: 'rss',
      category: '财经',
    },
  ],
  
  // 中国新闻
  china: [
    {
      name: '新华网',
      url: 'http://www.news.cn/politics/news_politics.xml',
      type: 'rss',
      category: '国内',
    },
    {
      name: '人民网',
      url: 'http://www.people.com.cn/rss/politics.xml',
      type: 'rss',
      category: '国内',
    },
  ],
};

/**
 * 新闻爬虫服务
 */
export class NewsCrawler {
  
  /**
   * 抓取RSS源
   */
  async fetchRSS(sourceUrl: string, sourceName: string, category: string) {
    try {
      console.log(`📰 Fetching RSS from ${sourceName}...`);
      
      const feed = await rssParser.parseURL(sourceUrl);
      const newsItems = [];
      
      for (const item of feed.items) {
        try {
          // 检查是否已存在（根据标题去重）
          const existing = await prisma.news.findFirst({
            where: { 
              title: item.title || '',
              sourceName,
            },
          });
          
          if (existing) {
            continue;
          }
          
          const news = await prisma.news.create({
            data: {
              title: item.title || 'Untitled',
              summary: item.contentSnippet?.substring(0, 500) || item.summary || '',
              content: item.content || item['content:encoded'] || '',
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
   * 从RSS item中提取图片
   */
  private extractImage(item: any): string | null {
    // 尝试多种方式提取图片
    if (item.enclosure?.url) {
      return item.enclosure.url;
    }
    
    if (item.content) {
      const $ = cheerio.load(item.content);
      const img = $('img').first();
      if (img.attr('src')) {
        return img.attr('src') || null;
      }
    }
    
    // 从 media:content 提取
    if (item['media:content']?.url) {
      return item['media:content'].url;
    }
    
    return null;
  }
  
  /**
   * 使用 NewsAPI 抓取（需要API Key）
   */
  async fetchFromNewsAPI(apiKey: string, category: string = 'general') {
    try {
      console.log(`📡 Fetching from NewsAPI (${category})...`);
      
      const response = await axios.get('https://newsapi.org/v2/top-headlines', {
        params: {
          country: 'us',
          category,
          apiKey,
          pageSize: 50,
        },
      });
      
      const articles = response.data.articles || [];
      const newsItems = [];
      
      for (const article of articles) {
        if (!article.title || article.title === '[Removed]') continue;
        
        // 去重检查
        const existing = await prisma.news.findFirst({
          where: { 
            title: article.title,
            sourceName: article.source?.name || 'NewsAPI',
          },
        });
        
        if (existing) continue;
        
        const news = await prisma.news.create({
          data: {
            title: article.title,
            summary: article.description || '',
            content: article.content || '',
            imageUrl: article.urlToImage,
            sourceName: article.source?.name || 'NewsAPI',
            sourceUrl: article.url,
            sourceType: 'api',
            category: this.mapNewsAPICategory(category),
            publishedAt: article.publishedAt ? new Date(article.publishedAt) : new Date(),
            status: NewsStatus.published,
            isPremium: false,
          },
        });
        
        newsItems.push(news);
      }
      
      console.log(`✅ Saved ${newsItems.length} news from NewsAPI`);
      return newsItems;
    } catch (error) {
      console.error('Failed to fetch from NewsAPI:', error);
      return [];
    }
  }
  
  /**
   * 映射 NewsAPI 分类
   */
  private mapNewsAPICategory(category: string): string {
    const mapping: Record<string, string> = {
      general: '综合',
      business: '财经',
      technology: '科技',
      entertainment: '娱乐',
      sports: '体育',
      science: '科学',
      health: '健康',
    };
    return mapping[category] || '综合';
  }
  
  /**
   * 抓取所有配置的新闻源
   */
  async fetchAllSources() {
    console.log('🚀 Starting news crawl...');
    const results = [];
    
    for (const [category, sources] of Object.entries(NEWS_SOURCES)) {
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
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          console.error(`Error fetching ${source.name}:`, error);
        }
      }
    }
    
    console.log(`🎉 Crawl complete. Total: ${results.length} news items`);
    return results;
  }
}

export const newsCrawler = new NewsCrawler();