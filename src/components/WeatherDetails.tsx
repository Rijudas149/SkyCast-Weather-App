import type { AirQualityCurrent } from '../types/weather';
import type { WeatherCurrent } from '../types/weather';
import { formatWind } from '../utils/formatters';
import { getAqiInfo, getUvLevel, getWindDirection } from '../utils/weatherCodes';

interface WeatherDetailsProps {
  current: WeatherCurrent;
  airQuality: AirQualityCurrent;
  windUnit: 'kmh' | 'mph';
}

export function WeatherDetails({ current, airQuality, windUnit }: WeatherDetailsProps) {
  const uv = getUvLevel(current.uv_index);
  const aqi = getAqiInfo(airQuality.us_aqi);

  const details = [
    {
      id: 'wind',
      icon: '💨',
      label: 'Wind',
      value: formatWind(current.wind_speed_10m, windUnit),
      sub: getWindDirection(current.wind_direction_10m),
    },
    {
      id: 'humidity',
      icon: '💧',
      label: 'Humidity',
      value: `${current.relative_humidity_2m}%`,
      sub: 'Relative',
    },
    {
      id: 'pressure',
      icon: '🎚️',
      label: 'Pressure',
      value: `${Math.round(current.surface_pressure)} hPa`,
      sub: 'Sea level',
    },
    {
      id: 'uv',
      icon: '☀️',
      label: 'UV Index',
      value: current.uv_index.toFixed(1),
      sub: uv.label,
      level: uv.level,
    },
    {
      id: 'aqi',
      icon: '🌬️',
      label: 'Air Quality',
      value: String(airQuality.us_aqi),
      sub: aqi.label,
      level: aqi.level,
    },
    {
      id: 'pm25',
      icon: '🫁',
      label: 'PM2.5',
      value: `${airQuality.pm2_5.toFixed(1)} µg/m³`,
      sub: `PM10: ${airQuality.pm10.toFixed(1)}`,
    },
  ];

  return (
    <section className="weather-details" aria-label="Weather details">
      <h2 className="section-title">Details</h2>
      <div className="weather-details__grid">
        {details.map((d) => (
          <article
            key={d.id}
            className={`detail-card detail-card--${d.id}${d.level ? ` detail-card--level-${d.level}` : ''}`}
          >
            <span className="detail-card__icon" aria-hidden="true">
              {d.icon}
            </span>
            <div className="detail-card__body">
              <span className="detail-card__label">{d.label}</span>
              <span className="detail-card__value">{d.value}</span>
              <span className="detail-card__sub">{d.sub}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
