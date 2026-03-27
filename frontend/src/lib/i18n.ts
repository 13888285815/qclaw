/**
 * IP-Based Language Detection System
 * 根据访客IP自动匹配中英日德阿拉伯语言版本
 * 
 * 支持的语言:
 * - zh (中文) - 中国大陆、香港、台湾
 * - en (英语) - 美国、英国、澳大利亚、加拿大等英语国家
 * - ja (日语) - 日本
 * - de (德语) - 德国、奥地利、瑞士
 * - ar (阿拉伯语) - 阿拉伯国家
 */

import zh from '@/locales/zh.json';
import en from '@/locales/en.json';
import ja from '@/locales/ja.json';
import de from '@/locales/de.json';
import ar from '@/locales/ar.json';

// 语言配置
export const languages = {
  zh: { name: '中文', nativeName: '简体中文', flag: '🇨🇳', dir: 'ltr' },
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸', dir: 'ltr' },
  ja: { name: '日本語', nativeName: '日本語', flag: '🇯🇵', dir: 'ltr' },
  de: { name: 'Deutsch', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  ar: { name: 'العربية', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' }, // 阿拉伯语是RTL
};

// 支持的国家代码
type LanguageKey = keyof typeof languages;
type Translations = typeof zh;

// 翻译资源
const translations: Record<LanguageKey, Translations> = { zh, en, ja, de, ar };

// IP 到语言的映射表（基于地理区域）
const ipLanguageMap: Record<string, LanguageKey> = {
  // 🇨🇳 中国
  CN: 'zh',
  
  // 🇭🇰 香港
  HK: 'zh',
  
  // 🇹🇼 台湾
  TW: 'zh',
  
  // 🇲🇴 澳门
  MO: 'zh',
  
  // 🇸🇬 新加坡
  SG: 'zh',
  
  // 🇯🇵 日本
  JP: 'ja',
  
  // 🇩🇪 德国
  DE: 'de',
  
  // 🇦🇹 奥地利
  AT: 'de',
  
  // 🇨🇭 瑞士
  CH: 'de',
  
  // 🇱🇮 列支敦士登
  LI: 'de',
  
  // 🇱🇺 卢森堡
  LU: 'de',
  
  // 🇧🇪 比利时
  BE: 'de',
  
  // 阿拉伯国家
  SA: 'ar', // 沙特阿拉伯
  AE: 'ar', // 阿联酋
  EG: 'ar', // 埃及
  IQ: 'ar', // 伊拉克
  KW: 'ar', // 科威特
  QA: 'ar', // 卡塔尔
  BH: 'ar', // 巴林
  OM: 'ar', // 阿曼
  YE: 'ar', // 也门
  JO: 'ar', // 约旦
  LB: 'ar', // 黎巴嫩
  SY: 'ar', // 叙利亚
  LY: 'ar', // 利比亚
  TN: 'ar', // 突尼斯
  DZ: 'ar', // 阿尔及利亚
  MA: 'ar', // 摩洛哥
  SD: 'ar', // 苏丹
  MR: 'ar', // 毛里塔尼亚
  SO: 'ar', // 索马里
  DJ: 'ar', // 吉布提
  KM: 'ar', // 科摩罗
  PS: 'ar', // 巴勒斯坦
  
  // 默认英语国家
  US: 'en',
  GB: 'en',
  AU: 'en',
  CA: 'en',
  NZ: 'en',
  IE: 'en',
  IN: 'en', // 印度使用英语
  PH: 'en', // 菲律宾使用英语
  MY: 'en', // 马来西亚使用英语
};

/**
 * 根据国家代码获取语言
 */
export function getLanguageByCountry(countryCode: string): LanguageKey {
  return ipLanguageMap[countryCode.toUpperCase()] || 'en';
}

/**
 * 获取翻译文本
 */
export function t(lang: LanguageKey, path: string): string {
  const keys = path.split('.');
  let value: any = translations[lang];
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      // 如果找不到，尝试回退到英语
      value = translations.en;
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          return path; // 返回路径作为默认值
        }
      }
      break;
    }
  }
  
  return typeof value === 'string' ? value : path;
}

/**
 * 检测浏览器语言
 */
export function detectBrowserLanguage(): LanguageKey {
  if (typeof window === 'undefined') return 'en';
  
  const browserLang = navigator.language || 'en';
  const lang = browserLang.split('-')[0].toLowerCase();
  
  if (lang in languages) {
    return lang as LanguageKey;
  }
  
  return 'en';
}

/**
 * 获取HTML方向（RTL支持）
 */
export function getDirection(lang: LanguageKey): 'ltr' | 'rtl' {
  return languages[lang].dir;
}

/**
 * 存储/获取用户语言偏好
 */
const STORAGE_KEY = 'preferred_language';

export function getStoredLanguage(): LanguageKey | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY) as LanguageKey | null;
}

export function setStoredLanguage(lang: LanguageKey): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, lang);
}

/**
 * 完整的语言检测流程
 * 优先级：用户设置 > IP检测 > 浏览器语言 > 默认英语
 */
export async function detectLanguage(ipCountryCode?: string): Promise<LanguageKey> {
  // 1. 检查用户本地存储的语言偏好
  const stored = getStoredLanguage();
  if (stored && stored in languages) {
    return stored;
  }
  
  // 2. 根据IP检测语言
  if (ipCountryCode) {
    const ipLang = getLanguageByCountry(ipCountryCode);
    return ipLang;
  }
  
  // 3. 使用浏览器语言
  return detectBrowserLanguage();
}

/**
 * 格式化翻译函数（用于动态内容）
 */
export function createTranslator(lang: LanguageKey) {
  return (path: string, params?: Record<string, string | number>): string => {
    let text = t(lang, path);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        text = text.replace(new RegExp(`{${key}}`, 'g'), String(value));
      });
    }
    
    return text;
  };
}
