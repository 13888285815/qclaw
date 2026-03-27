'use client';

import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { languages } from '@/lib/i18n';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'inline' | 'flags';
  showLabel?: boolean;
  className?: string;
}

export default function LanguageSwitcher({ 
  variant = 'dropdown', 
  showLabel = true,
  className = '' 
}: LanguageSwitcherProps) {
  const { language, setLanguage, t, isDetected } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languages[language];

  // 下拉菜单样式
  if (variant === 'dropdown') {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
        >
          <span className="text-lg">{currentLang.flag}</span>
          {showLabel && <span>{currentLang.nativeName}</span>}
          {isDetected && (
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full" title="自动检测" />
          )}
          <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 py-2 bg-white rounded-lg shadow-xl border border-gray-100 z-50 min-w-[160px]">
            {(Object.entries(languages) as [keyof typeof languages, typeof languages[keyof typeof languages]][]).map(([code, lang]) => (
              <button
                key={code}
                onClick={() => {
                  setLanguage(code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors ${
                  language === code ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <div className="text-left">
                  <div className="font-medium">{lang.nativeName}</div>
                  <div className="text-xs text-gray-500">{lang.name}</div>
                </div>
                {language === code && (
                  <svg className="w-4 h-4 ml-auto text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 内联样式
  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        {(Object.entries(languages) as [keyof typeof languages, typeof languages[keyof typeof languages]][]).map(([code, lang]) => (
          <button
            key={code}
            onClick={() => setLanguage(code)}
            className={`px-2 py-1 rounded text-sm font-medium transition-colors ${
              language === code 
                ? 'bg-blue-500 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {lang.nativeName}
          </button>
        ))}
      </div>
    );
  }

  // 国旗样式
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {(Object.entries(languages) as [keyof typeof languages, typeof languages[keyof typeof languages]][]).map(([code, lang]) => (
        <button
          key={code}
          onClick={() => setLanguage(code)}
          className={`text-xl hover:scale-110 transition-transform ${
            language === code ? 'ring-2 ring-blue-500 rounded' : 'opacity-60 hover:opacity-100'
          }`}
          title={lang.nativeName}
        >
          {lang.flag}
        </button>
      ))}
    </div>
  );
}
