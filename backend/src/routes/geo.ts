/**
 * IP Geolocation & Language Detection API
 * 根据访客IP自动返回对应语言版本
 */

import { Router, Request, Response } from 'express';

const router = Router();

// 免费IP地理位置API（使用 ip-api.com）
const IP_API_BASE = 'http://ip-api.com/json';

// 国家到语言的映射
const countryToLanguage: Record<string, 'zh' | 'en' | 'ja' | 'de' | 'ar'> = {
  // 🇨🇳 中文
  CN: 'zh',
  HK: 'zh',
  TW: 'zh',
  MO: 'zh',
  SG: 'zh',
  
  // 🇯🇵 日语
  JP: 'ja',
  
  // 🇩🇪 德语
  DE: 'de',
  AT: 'de',
  CH: 'de',
  LI: 'de',
  LU: 'de',
  BE: 'de',
  
  // 🇸🇦🇦🇪 阿拉伯语
  SA: 'ar',
  AE: 'ar',
  EG: 'ar',
  IQ: 'ar',
  KW: 'ar',
  QA: 'ar',
  BH: 'ar',
  OM: 'ar',
  YE: 'ar',
  JO: 'ar',
  LB: 'ar',
  SY: 'ar',
  LY: 'ar',
  TN: 'ar',
  DZ: 'ar',
  MA: 'ar',
  SD: 'ar',
  MR: 'ar',
  SO: 'ar',
  DJ: 'ar',
  KM: 'ar',
  PS: 'ar',
  
  // 默认英语
  US: 'en',
  GB: 'en',
  AU: 'en',
  CA: 'en',
  NZ: 'en',
  IE: 'en',
  IN: 'en',
  PH: 'en',
  MY: 'en',
};

/**
 * GET /api/geo/detect
 * 检测访客IP并返回语言信息
 */
router.get('/detect', async (req: Request, res: Response) => {
  try {
    // 获取客户端IP
    const clientIP = req.headers['x-forwarded-for']?.toString().split(',')[0].trim()
      || req.headers['x-real-ip']?.toString()
      || req.socket.remoteAddress
      || '127.0.0.1';
    
    // 清理本地IP
    const cleanIP = clientIP.replace(/^::ffff:/, '').replace(/^::1$/, '127.0.0.1');
    
    // 跳过本地IP的API查询
    if (cleanIP === '127.0.0.1' || cleanIP === '::1' || cleanIP.startsWith('192.168.') || cleanIP.startsWith('10.')) {
      // 本地访问，默认返回英语
      return res.json({
        success: true,
        data: {
          ip: cleanIP,
          country: 'US',
          countryName: 'Local',
          language: 'en',
          languageName: 'English',
          isLocal: true,
        }
      });
    }
    
    // 调用IP地理位置API
    const response = await fetch(`${IP_API_BASE}/${cleanIP}?fields=status,country,countryCode`);
    const geoData = await response.json() as { status: string; country: string; countryCode: string };
    
    if (geoData.status !== 'success') {
      // API调用失败，返回默认语言
      return res.json({
        success: false,
        data: {
          ip: cleanIP,
          language: 'en',
          languageName: 'English',
          fallback: true,
        }
      });
    }
    
    const countryCode = geoData.countryCode;
    const language = countryToLanguage[countryCode] || 'en';
    
    const languageNames: Record<string, string> = {
      zh: '中文',
      en: 'English',
      ja: '日本語',
      de: 'Deutsch',
      ar: 'العربية',
    };
    
    return res.json({
      success: true,
      data: {
        ip: cleanIP,
        country: countryCode,
        countryName: geoData.country,
        language,
        languageName: languageNames[language],
        isLocal: false,
      }
    });
    
  } catch (error) {
    console.error('Geo detection error:', error);
    return res.json({
      success: false,
      data: {
        language: 'en',
        languageName: 'English',
        error: true,
      }
    });
  }
});

/**
 * GET /api/geo/languages
 * 获取支持的语言列表
 */
router.get('/languages', (req: Request, res: Response) => {
  return res.json({
    success: true,
    data: {
      languages: [
        { code: 'zh', name: '中文', nativeName: '简体中文', flag: '🇨🇳', dir: 'ltr' },
        { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', dir: 'ltr' },
        { code: 'ja', name: '日本語', nativeName: '日本語', flag: '🇯🇵', dir: 'ltr' },
        { code: 'de', name: 'Deutsch', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
        { code: 'ar', name: 'العربية', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
      ]
    }
  });
});

export default router;
