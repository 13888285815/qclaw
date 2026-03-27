'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  detectLanguage, 
  getLanguageByCountry, 
  t as translate, 
  getDirection, 
  getStoredLanguage,
  setStoredLanguage,
  createTranslator,
  languages,
  LanguageKey
} from '@/lib/i18n';

interface LanguageContextType {
  language: LanguageKey;
  setLanguage: (lang: LanguageKey) => void;
  t: (path: string, params?: Record<string, string | number>) => string;
  direction: 'ltr' | 'rtl';
  isLoading: boolean;
  isDetected: boolean;
  availableLanguages: typeof languages;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageKey>('en');
  const [isLoading, setIsLoading] = useState(true);
  const [isDetected, setIsDetected] = useState(false);

  // 初始化语言检测
  useEffect(() => {
    async function initLanguage() {
      try {
        // 1. 检查本地存储的语言偏好
        const stored = getStoredLanguage();
        if (stored && stored in languages) {
          setLanguageState(stored);
          setIsLoading(false);
          return;
        }

        // 2. 调用后端API获取IP地理位置
        const response = await axios.get('/api/geo/detect');
        if (response.data.success) {
          const detectedLang = response.data.data.language as LanguageKey;
          setLanguageState(detectedLang);
          setIsDetected(true);
          // 静默存储检测到的语言
          setStoredLanguage(detectedLang);
        }
      } catch (error) {
        console.error('Language detection error:', error);
        // 降级到浏览器语言
        const browserLang = detectLanguage();
        setLanguageState(browserLang);
      } finally {
        setIsLoading(false);
      }
    }

    initLanguage();
  }, []);

  // 设置语言
  const setLanguage = useCallback((lang: LanguageKey) => {
    setLanguageState(lang);
    setStoredLanguage(lang);
    setIsDetected(false);
  }, []);

  // 翻译函数
  const t = useCallback((path: string, params?: Record<string, string | number>) => {
    let text = translate(language, path);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        text = text.replace(new RegExp(`{${key}}`, 'g'), String(value));
      });
    }
    
    return text;
  }, [language]);

  const direction = getDirection(language);

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      direction,
      isLoading,
      isDetected,
      availableLanguages: languages,
    }}>
      <div dir={direction} lang={language}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// 便捷hook：仅获取翻译函数
export function useTranslation() {
  const { t } = useLanguage();
  return { t };
}
