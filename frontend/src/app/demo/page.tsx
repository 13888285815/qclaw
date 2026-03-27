'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import axios from 'axios';

interface GeoInfo {
  ip: string;
  country: string;
  countryName: string;
  language: string;
  languageName: string;
  isLocal: boolean;
  isDetected?: boolean;
}

export default function DemoPage() {
  const { t, language, setLanguage, direction, isLoading, isDetected } = useLanguage();
  const [geoInfo, setGeoInfo] = useState<GeoInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGeo() {
      try {
        const response = await axios.get('/api/geo/detect');
        if (response.data.success) {
          setGeoInfo(response.data.data);
        }
      } catch (error) {
        console.error('Geo fetch error:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchGeo();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Detecting your location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200" dir={direction}>
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <span className="text-4xl">🌐</span>
                IP-Based Language Detection Demo
              </h1>
              <p className="text-gray-600 mt-2">Automatically detect visitor location and display content in their language</p>
            </div>
            <LanguageSwitcher variant="dropdown" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Detection Status Card */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">📍</span> Your Detection Status
          </h2>
          
          {loading ? (
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ) : geoInfo ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">IP Address</p>
                <p className="font-mono font-bold text-gray-900">{geoInfo.ip}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Country</p>
                <p className="font-bold text-gray-900">{geoInfo.countryName} ({geoInfo.country})</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-500 mb-1">Detected Language</p>
                <p className="font-bold text-blue-600 text-lg">
                  {geoInfo.language === 'zh' && '🇨🇳 中文'}
                  {geoInfo.language === 'en' && '🇺🇸 English'}
                  {geoInfo.language === 'ja' && '🇯🇵 日本語'}
                  {geoInfo.language === 'de' && '🇩🇪 Deutsch'}
                  {geoInfo.language === 'ar' && '🇸🇦 العربية'}
                </p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-sm text-green-500 mb-1">Status</p>
                <p className="font-bold text-green-600">
                  {geoInfo.isLocal ? '🏠 Local Visit' : '🌍 Real Detection'}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Unable to detect location</p>
          )}
        </section>

        {/* Language Switcher Showcase */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">🎛️</span> Language Switcher Variants
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">Variant 1: Flags</p>
              <div className="bg-gray-50 rounded-xl p-4">
                <LanguageSwitcher variant="flags" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">Variant 2: Dropdown</p>
              <div className="bg-gray-50 rounded-xl p-4">
                <LanguageSwitcher variant="dropdown" showLabel />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">Variant 3: Inline</p>
              <div className="bg-gray-50 rounded-xl p-4">
                <LanguageSwitcher variant="inline" />
              </div>
            </div>
          </div>
        </section>

        {/* Translation Examples */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">📝</span> Translation Examples
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Common Translations */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 mb-4">Common UI</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Home:</span>
                  <span className="font-medium text-blue-600">{t('common.home')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">News:</span>
                  <span className="font-medium text-blue-600">{t('common.news')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Videos:</span>
                  <span className="font-medium text-blue-600">{t('common.videos')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Subscribe:</span>
                  <span className="font-medium text-blue-600">{t('common.subscribe')}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Login:</span>
                  <span className="font-medium text-blue-600">{t('common.login')}</span>
                </div>
              </div>
            </div>

            {/* Home Page Translations */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 mb-4">Home Page</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Title:</span>
                  <span className="font-medium text-blue-600">{t('home.title')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Subtitle:</span>
                  <span className="font-medium text-blue-600">{t('home.subtitle')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Latest News:</span>
                  <span className="font-medium text-blue-600">{t('home.latestNews')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600">Trending:</span>
                  <span className="font-medium text-blue-600">{t('home.trending')}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">View More:</span>
                  <span className="font-medium text-blue-600">{t('home.viewMore')}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Supported Languages Grid */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">🌍</span> Supported Languages
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { code: 'zh', name: '中文', native: '简体中文', flag: '🇨🇳', countries: 'CN, HK, TW, SG' },
              { code: 'en', name: 'English', native: 'English', flag: '🇺🇸', countries: 'US, UK, AU, CA' },
              { code: 'ja', name: '日本語', native: '日本語', flag: '🇯🇵', countries: 'JP' },
              { code: 'de', name: 'Deutsch', native: 'Deutsch', flag: '🇩🇪', countries: 'DE, AT, CH' },
              { code: 'ar', name: 'العربية', native: 'العربية', flag: '🇸🇦', countries: 'SA, AE, EG', rtl: true },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code as any)}
                className={`rounded-xl p-4 text-center transition-all hover:scale-105 ${
                  language === lang.code 
                    ? 'bg-blue-500 text-white shadow-lg ring-4 ring-blue-200' 
                    : 'bg-gray-50 hover:bg-gray-100'
                } ${lang.rtl ? (language === lang.code ? '' : '') : ''}`}
              >
                <div className="text-4xl mb-2">{lang.flag}</div>
                <div className={`font-bold ${language === lang.code ? '' : 'text-gray-900'}`}>
                  {lang.native}
                </div>
                <div className={`text-sm mt-1 ${language === lang.code ? 'text-blue-100' : 'text-gray-500'}`}>
                  {lang.name}
                </div>
                <div className={`text-xs mt-2 ${language === lang.code ? 'text-blue-100' : 'text-gray-400'}`}>
                  {lang.countries}
                </div>
                {lang.rtl && (
                  <div className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block ${
                    language === lang.code ? 'bg-blue-400' : 'bg-orange-100 text-orange-600'
                  }`}>
                    RTL
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* RTL Demo (Arabic) */}
        {language === 'ar' && (
          <section className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="text-2xl">🇴🇲</span> RTL (Right-to-Left) Support
            </h2>
            <p className="text-green-100">
              This section demonstrates RTL (Right-to-Left) layout support for Arabic language.
              The entire page direction has been automatically switched to RTL!
            </p>
            <div className="mt-4 flex gap-4">
              <div className="bg-white/20 rounded-lg p-3">
                <p className="text-sm text-green-100">Direction</p>
                <p className="font-bold">{direction}</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3">
                <p className="text-sm text-green-100">Language</p>
                <p className="font-bold">العربية</p>
              </div>
            </div>
          </section>
        )}

        {/* API Endpoint Info */}
        <section className="bg-gray-800 rounded-2xl shadow-lg p-6 text-white">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span className="text-2xl">🔗</span> API Endpoint
          </h2>
          <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
            <p className="text-green-400">GET</p>
            <p className="text-yellow-300">/api/geo/detect</p>
          </div>
          <p className="text-gray-400 mt-4 text-sm">
            This endpoint automatically detects the visitor's IP and returns their country and recommended language.
            Works with or without API keys using ip-api.com.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-8 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500">
          <p>IP-Based Language Detection System © 2026</p>
          <p className="text-sm mt-2">
            Supports: 简体中文 | English | 日本語 | Deutsch | العربية
          </p>
        </div>
      </footer>
    </div>
  );
}
