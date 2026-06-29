export interface WeatherInfo {
  label: string;
  icon: string;
  mood: 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';
}

const WMO_CODES: Record<number, WeatherInfo> = {
  0: { label: 'Clear sky', icon: '☀️', mood: 'clear' },
  1: { label: 'Mainly clear', icon: '🌤️', mood: 'clear' },
  2: { label: 'Partly cloudy', icon: '⛅', mood: 'cloudy' },
  3: { label: 'Overcast', icon: '☁️', mood: 'cloudy' },
  45: { label: 'Foggy', icon: '🌫️', mood: 'fog' },
  48: { label: 'Depositing rime fog', icon: '🌫️', mood: 'fog' },
  51: { label: 'Light drizzle', icon: '🌦️', mood: 'rain' },
  53: { label: 'Moderate drizzle', icon: '🌦️', mood: 'rain' },
  55: { label: 'Dense drizzle', icon: '🌧️', mood: 'rain' },
  56: { label: 'Freezing drizzle', icon: '🌧️', mood: 'rain' },
  57: { label: 'Dense freezing drizzle', icon: '🌧️', mood: 'rain' },
  61: { label: 'Slight rain', icon: '🌦️', mood: 'rain' },
  63: { label: 'Moderate rain', icon: '🌧️', mood: 'rain' },
  65: { label: 'Heavy rain', icon: '🌧️', mood: 'rain' },
  66: { label: 'Freezing rain', icon: '🌧️', mood: 'rain' },
  67: { label: 'Heavy freezing rain', icon: '🌧️', mood: 'rain' },
  71: { label: 'Slight snow', icon: '🌨️', mood: 'snow' },
  73: { label: 'Moderate snow', icon: '❄️', mood: 'snow' },
  75: { label: 'Heavy snow', icon: '❄️', mood: 'snow' },
  77: { label: 'Snow grains', icon: '❄️', mood: 'snow' },
  80: { label: 'Slight rain showers', icon: '🌦️', mood: 'rain' },
  81: { label: 'Moderate rain showers', icon: '🌧️', mood: 'rain' },
  82: { label: 'Violent rain showers', icon: '⛈️', mood: 'storm' },
  85: { label: 'Slight snow showers', icon: '🌨️', mood: 'snow' },
  86: { label: 'Heavy snow showers', icon: '❄️', mood: 'snow' },
  95: { label: 'Thunderstorm', icon: '⛈️', mood: 'storm' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️', mood: 'storm' },
  99: { label: 'Thunderstorm with heavy hail', icon: '⛈️', mood: 'storm' },
};

export function getWeatherInfo(code: number): WeatherInfo {
  return WMO_CODES[code] ?? { label: 'Unknown', icon: '🌡️', mood: 'cloudy' };
}

export function getWindDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return dirs[index];
}

export function getUvLevel(uv: number): { label: string; level: 'low' | 'moderate' | 'high' | 'very-high' | 'extreme' } {
  if (uv <= 2) return { label: 'Low', level: 'low' };
  if (uv <= 5) return { label: 'Moderate', level: 'moderate' };
  if (uv <= 7) return { label: 'High', level: 'high' };
  if (uv <= 10) return { label: 'Very High', level: 'very-high' };
  return { label: 'Extreme', level: 'extreme' };
}

export function getAqiInfo(aqi: number): { label: string; level: 'good' | 'moderate' | 'unhealthy-sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous' } {
  if (aqi <= 50) return { label: 'Good', level: 'good' };
  if (aqi <= 100) return { label: 'Moderate', level: 'moderate' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', level: 'unhealthy-sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy', level: 'unhealthy' };
  if (aqi <= 300) return { label: 'Very Unhealthy', level: 'very-unhealthy' };
  return { label: 'Hazardous', level: 'hazardous' };
}
