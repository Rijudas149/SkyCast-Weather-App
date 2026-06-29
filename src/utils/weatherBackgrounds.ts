import type { WeatherInfo } from './weatherCodes';

export type BackgroundScene =
  | 'default'
  | 'clear-day'
  | 'clear-night'
  | 'cloudy'
  | 'fog'
  | 'rain-light'
  | 'rain'
  | 'snow'
  | 'storm';

const LIGHT_RAIN_CODES = new Set([51, 53, 56, 57, 61, 80, 85]);

/**
 * Watermark-free looping videos from Mixkit (Mixkit Free License).
 * fog — forest on a foggy day | light_rain — rain on lake close-up
 * snow — snow falling in a pine forest
 */
const VIDEO_URLS: Record<BackgroundScene, string> = {
  default: '/backgrounds/cloudy.mp4',
  'clear-day': '/backgrounds/clear-day.mp4',
  'clear-night': '/backgrounds/clear-night.mp4',
  cloudy: '/backgrounds/cloudy.mp4',
  fog: '/backgrounds/fog.mp4',
  'rain-light': '/backgrounds/light_rain.mp4',
  rain: '/backgrounds/rain.mp4',
  snow: '/backgrounds/snow.mp4',
  storm: '/backgrounds/thunderstorm.mp4',
};

export function getBackgroundScene(
  mood: WeatherInfo['mood'],
  isNight: boolean,
  weatherCode?: number,
): BackgroundScene {
  switch (mood) {
    case 'clear':
      return isNight ? 'clear-night' : 'clear-day';
    case 'cloudy':
      return 'cloudy';
    case 'fog':
      return 'fog';
    case 'rain':
      if (weatherCode && LIGHT_RAIN_CODES.has(weatherCode)) return 'rain-light';
      return 'rain';
    case 'snow':
      return 'snow';
    case 'storm':
      return 'storm';
    default:
      return 'default';
  }
}

export function getBackgroundVideoUrl(scene: BackgroundScene): string {
  return VIDEO_URLS[scene];
}

export function isNightScene(scene: BackgroundScene): boolean {
  return scene === 'clear-night';
}
