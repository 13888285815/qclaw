'use client';

import { useEffect, useState } from 'react';

interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet';
  os: 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'unknown';
  browser: string;
  screenWidth: number;
  screenHeight: number;
}

/**
 * 设备检测 Hook
 * 自动识别用户设备类型
 */
export function useDevice(): DeviceInfo {
  const [device, setDevice] = useState<DeviceInfo>({
    type: 'desktop',
    os: 'unknown',
    browser: 'unknown',
    screenWidth: 0,
    screenHeight: 0,
  });
  
  useEffect(() => {
    const detectDevice = () => {
      const ua = navigator.userAgent;
      
      // 检测操作系统
      let os: DeviceInfo['os'] = 'unknown';
      if (/iPhone|iPad|iPod/i.test(ua)) {
        os = 'ios';
      } else if (/Android/i.test(ua)) {
        os = 'android';
      } else if (/Windows/i.test(ua)) {
        os = 'windows';
      } else if (/Mac OS X/i.test(ua)) {
        os = 'mac';
      } else if (/Linux/i.test(ua)) {
        os = 'linux';
      }
      
      // 检测设备类型
      let type: DeviceInfo['type'] = 'desktop';
      const isMobile = /Mobile|Android|iPhone|iPad|iPod|Windows Phone/i.test(ua);
      const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || 
                       (/Android/i.test(ua) && !/Mobile/i.test(ua));
      
      if (isTablet) {
        type = 'tablet';
      } else if (isMobile) {
        type = 'mobile';
      }
      
      // 检测浏览器
      let browser = 'unknown';
      if (/Edg/i.test(ua)) {
        browser = 'edge';
      } else if (/Chrome/i.test(ua)) {
        browser = 'chrome';
      } else if (/Safari/i.test(ua)) {
        browser = 'safari';
      } else if (/Firefox/i.test(ua)) {
        browser = 'firefox';
      } else if (/MSIE|Trident/i.test(ua)) {
        browser = 'ie';
      }
      
      setDevice({
        type,
        os,
        browser,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
      });
    };
    
    detectDevice();
    window.addEventListener('resize', detectDevice);
    return () => window.removeEventListener('resize', detectDevice);
  }, []);
  
  return device;
}

/**
 * 响应式布局 Hook
 */
export function useResponsive() {
  const device = useDevice();
  
  return {
    ...device,
    isMobile: device.type === 'mobile',
    isTablet: device.type === 'tablet',
    isDesktop: device.type === 'desktop',
    isTouch: device.type !== 'desktop',
    isIOS: device.os === 'ios',
    isAndroid: device.os === 'android',
    isSmall: device.screenWidth < 640,
    isMedium: device.screenWidth >= 640 && device.screenWidth < 1024,
    isLarge: device.screenWidth >= 1024,
  };
}