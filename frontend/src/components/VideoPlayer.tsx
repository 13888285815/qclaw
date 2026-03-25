'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
         PictureInPicture, RotateCw, Smartphone, Monitor } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  autoPlay?: boolean;
  isLocked?: boolean;
  onUnlock?: () => void;
}

type DisplayMode = 'normal' | 'fullscreen' | 'pip';

export default function VideoPlayer({ 
  src, 
  poster, 
  title, 
  autoPlay = false,
  isLocked = false,
  onUnlock,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPip, setIsPip] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('normal');
  
  // 自适应容器大小
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        // 根据容器宽度调整视频尺寸
        containerRef.current.style.maxHeight = `${width * 9 / 16}px`;
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // 播放/暂停
  const togglePlay = useCallback(() => {
    if (isLocked) {
      onUnlock?.();
      return;
    }
    
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying, isLocked, onUnlock]);
  
  // 静音切换
  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);
  
  // 全屏切换
  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
        setDisplayMode('fullscreen');
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
        setDisplayMode('normal');
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  }, []);
  
  // 画中画
  const togglePip = useCallback(async () => {
    if (!videoRef.current) return;
    
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPip(false);
        setDisplayMode('normal');
      } else {
        await videoRef.current.requestPictureInPicture();
        setIsPip(true);
        setDisplayMode('pip');
      }
    } catch (error) {
      console.error('PiP error:', error);
    }
  }, []);
  
  // 横竖屏切换
  const toggleAspectRatio = useCallback(() => {
    setAspectRatio(prev => prev === '16:9' ? '9:16' : '16:9');
  }, []);
  
  // 进度更新
  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(progress);
    }
  }, []);
  
  // 跳转进度
  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = pos * videoRef.current.duration;
    }
  }, [isLocked]);
  
  // 视频加载完成
  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      // 检测视频方向
      if (videoRef.current.videoHeight > videoRef.current.videoWidth) {
        setAspectRatio('9:16');
      }
    }
  }, []);
  
  if (isLocked) {
    return (
      <div 
        className="relative w-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center"
        style={{ aspectRatio: '16/9' }}
      >
        {poster && (
          <img 
            src={poster} 
            alt={title || 'Video thumbnail'}
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
        )}
        <div className="relative z-10 text-center p-8">
          <Lock className="w-16 h-16 text-white mx-auto mb-4" />
          <p className="text-white text-lg mb-4">订阅后观看完整视频</p>
          <button 
            onClick={onUnlock}
            className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg transition"
          >
            立即订阅 ¥9.9/月
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div 
      ref={containerRef}
      className={`relative w-full bg-black rounded-lg overflow-hidden group ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
      style={{ aspectRatio: aspectRatio === '16:9' ? '16/9' : '9/16' }}
    >
      {/* 视频元素 */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        playsInline
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
      
      {/* 控制栏 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* 进度条 */}
        <div 
          className="h-1 bg-gray-600 rounded-full mb-4 cursor-pointer"
          onClick={handleSeek}
        >
          <div 
            className="h-full bg-primary-500 rounded-full relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow" />
          </div>
        </div>
        
        {/* 控制按钮 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* 播放/暂停 */}
            <button onClick={togglePlay} className="text-white hover:text-primary-400">
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>
            
            {/* 音量 */}
            <div className="flex items-center gap-2">
              <button onClick={toggleMute} className="text-white hover:text-primary-400">
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input 
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => {
                  const vol = parseFloat(e.target.value);
                  setVolume(vol);
                  if (videoRef.current) videoRef.current.volume = vol;
                }}
                className="w-20 h-1 accent-primary-500"
              />
            </div>
            
            {/* 时间 */}
            <span className="text-white text-sm">
              {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            {/* 横竖屏 */}
            <button 
              onClick={toggleAspectRatio}
              className="text-white hover:text-primary-400"
              title={aspectRatio === '16:9' ? '切换竖屏' : '切换横屏'}
            >
              {aspectRatio === '16:9' ? <Smartphone className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </button>
            
            {/* 画中画 */}
            <button 
              onClick={togglePip}
              className={`text-white hover:text-primary-400 ${isPip ? 'text-primary-400' : ''}`}
              title="画中画"
            >
              <PictureInPicture className="w-5 h-5" />
            </button>
            
            {/* 全屏 */}
            <button 
              onClick={toggleFullscreen}
              className="text-white hover:text-primary-400"
              title={isFullscreen ? '退出全屏' : '全屏'}
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* 标题 */}
      {title && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent p-4">
          <h3 className="text-white text-sm font-medium truncate">{title}</h3>
        </div>
      )}
      
      {/* 居中播放按钮 */}
      {!isPlaying && (
        <button 
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="w-16 h-16 bg-white/30 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/40 transition">
            <Play className="w-8 h-8 text-white ml-1" />
          </div>
        </button>
      )}
    </div>
  );
}

// 格式化时间
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

import { Lock } from 'lucide-react';