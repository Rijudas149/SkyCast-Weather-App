import type { WeatherCurrent } from '../types/weather';
import { formatTemp } from '../utils/formatters';
import { getWeatherInfo } from '../utils/weatherCodes';

interface CurrentWeatherProps {
  current: WeatherCurrent;
  locationName: string;
  tempUnit: 'C' | 'F';
  onToggleUnit: () => void;
}

export function CurrentWeather({ current, locationName, tempUnit, onToggleUnit }: CurrentWeatherProps) {
  const info = getWeatherInfo(current.weather_code);

  return (
    <section className="current-weather" aria-label="Current weather">
      <div className="current-weather__hero">
        <div className="current-weather__icon-wrap">
          <span
            className={`current-weather__icon current-weather__icon--${info.mood}${current.is_day ? '' : ' current-weather__icon--night'}`}
            role="img"
            aria-label={info.label}
          >
            {info.icon}
          </span>
        </div>
        <div className="current-weather__main">
          <h1 className="current-weather__location">{locationName}</h1>
          <p className="current-weather__condition">{info.label}</p>
          <button
            type="button"
            className="current-weather__temp"
            onClick={onToggleUnit}
            title={`Switch to °${tempUnit === 'C' ? 'F' : 'C'}`}
          >
            {formatTemp(current.temperature_2m, tempUnit)}
          </button>
          <p className="current-weather__feels">
            Feels like {formatTemp(current.apparent_temperature, tempUnit)}
          </p>
        </div>
      </div>
    </section>
  );
}
