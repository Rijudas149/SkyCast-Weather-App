export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  placeType?: string;
  postcode?: string;
  source: 'geonames' | 'osm';
}

export interface WeatherCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  surface_pressure: number;
  uv_index: number;
  is_day: number;
}

export interface WeatherDaily {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  wind_speed_10m_max: number[];
  uv_index_max: number[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherHourly {
  time: string[];
  temperature_2m: number[];
  weather_code: number[];
  precipitation_probability: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  current: WeatherCurrent;
  daily: WeatherDaily;
  hourly: WeatherHourly;
}

export interface AirQualityCurrent {
  time: string;
  us_aqi: number;
  european_aqi: number;
  pm2_5: number;
  pm10: number;
}

export interface AirQualityData {
  current: AirQualityCurrent;
}

export interface LocationSelection {
  name: string;
  country: string;
  admin1?: string;
  postcode?: string;
  latitude: number;
  longitude: number;
  source?: 'gps' | 'search';
}
