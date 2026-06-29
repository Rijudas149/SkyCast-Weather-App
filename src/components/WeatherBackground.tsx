import { useEffect, useRef } from 'react';
import type { WeatherInfo } from '../utils/weatherCodes';
import {
  getBackgroundScene,
  getBackgroundVideoUrl,
  isNightScene,
} from '../utils/weatherBackgrounds';

interface WeatherBackgroundProps {
  mood: WeatherInfo['mood'];
  isNight: boolean;
  weatherCode?: number;
}

export function WeatherBackground({ mood, isNight, weatherCode }: WeatherBackgroundProps) {
  const scene = getBackgroundScene(mood, isNight, weatherCode);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nightFilter = isNightScene(scene) || isNight;
  const src = getBackgroundVideoUrl(scene);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const playVideo = () => {
      void video.play().catch(() => undefined);
    };

    video.addEventListener('loadeddata', playVideo);
    video.addEventListener('canplay', playVideo);

    if (video.readyState >= 2) {
      playVideo();
    }

    return () => {
      video.removeEventListener('loadeddata', playVideo);
      video.removeEventListener('canplay', playVideo);
    };
  }, [src]);

  return (
    <div className="weather-bg" aria-hidden="true">
      <video
        ref={videoRef}
        className={`weather-bg__video${nightFilter ? ' weather-bg__video--night' : ''}`}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />
      <div className="weather-bg__scrim" />
      <div className={`weather-bg__particles weather-bg__particles--${mood}`} />
    </div>
  );
}
