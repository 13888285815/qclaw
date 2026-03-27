import { NextResponse } from 'next/server';

// 获取访客IP和语言
export async function GET(request: Request) {
  try {
    // 获取客户端IP
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
    
    // 国家到语言的映射
    const countryToLanguage: Record<string, string> = {
      CN: 'zh', HK: 'zh', TW: 'zh', MO: 'zh', SG: 'zh',
      JP: 'ja',
      DE: 'de', AT: 'de', CH: 'de', LI: 'de', LU: 'de', BE: 'de',
      SA: 'ar', AE: 'ar', EG: 'ar', IQ: 'ar', KW: 'ar', QA: 'ar',
      BH: 'ar', OM: 'ar', YE: 'ar', JO: 'ar', LB: 'ar', SY: 'ar',
      LY: 'ar', TN: 'ar', DZ: 'ar', MA: 'ar', SD: 'ar', MR: 'ar',
      SO: 'ar', DJ: 'ar', KM: 'ar', PS: 'ar',
      US: 'en', GB: 'en', AU: 'en', CA: 'en', NZ: 'en',
      IE: 'en', IN: 'en', PH: 'en', MY: 'en',
    };
    
    const languageNames: Record<string, string> = {
      zh: '中文',
      en: 'English',
      ja: '日本語',
      de: 'Deutsch',
      ar: 'العربية',
    };
    
    // 本地IP返回默认语言
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      return NextResponse.json({
        success: true,
        data: {
          ip,
          country: 'US',
          countryName: 'Local',
          language: 'en',
          languageName: 'English',
          isLocal: true,
        }
      });
    }
    
    // 调用IP地理位置API
    try {
      const geoResponse = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,countryCode`);
      const geoData = await geoResponse.json();
      
      if (geoData.status === 'success') {
        const language = countryToLanguage[geoData.countryCode] || 'en';
        return NextResponse.json({
          success: true,
          data: {
            ip,
            country: geoData.countryCode,
            countryName: geoData.country,
            language,
            languageName: languageNames[language],
            isLocal: false,
          }
        });
      }
    } catch (e) {
      console.error('Geo API error:', e);
    }
    
    // 降级方案
    return NextResponse.json({
      success: true,
      data: {
        ip,
        language: 'en',
        languageName: 'English',
        fallback: true,
      }
    });
    
  } catch (error) {
    console.error('Geo detection error:', error);
    return NextResponse.json({
      success: false,
      data: {
        language: 'en',
        languageName: 'English',
      }
    });
  }
}
