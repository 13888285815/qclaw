// 定时任务：新闻爬虫
import cron from 'node-cron';
import { newsCrawler } from './news/crawler';
import { videoAggregator } from './video/aggregator';

/**
 * 启动定时任务
 */
export function startScheduler() {
  console.log('⏰ Starting scheduler...');
  
  // 每小时抓取新闻
  cron.schedule('0 * * * *', async () => {
    console.log('🕐 Hourly news crawl started');
    try {
      await newsCrawler.fetchAllSources();
    } catch (error) {
      console.error('Scheduled news crawl failed:', error);
    }
  });
  
  // 每天凌晨抓取视频排行榜
  cron.schedule('0 0 * * *', async () => {
    console.log('🕐 Daily video aggregation started');
    try {
      await videoAggregator.aggregateAll();
    } catch (error) {
      console.error('Scheduled video aggregation failed:', error);
    }
  });
  
  // 每小时清理过期订阅
  cron.schedule('0 * * * *', async () => {
    console.log('🕐 Subscription cleanup started');
    // TODO: 更新过期订阅状态
  });
  
  console.log('✅ Scheduler started');
}

// 手动触发爬虫（用于测试）
export async function runCrawler() {
  console.log('🚀 Manual crawler triggered');
  await newsCrawler.fetchAllSources();
}

export async function runVideoAggregator() {
  console.log('🚀 Manual video aggregation triggered');
  await videoAggregator.aggregateAll();
}