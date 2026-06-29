import type { WeatherDaily, WeatherHourly } from '../types/weather';
import { formatDayName, formatTemp, isToday } from '../utils/formatters';
import { getWeatherInfo } from '../utils/weatherCodes';

interface ForecastProps {
  daily: WeatherDaily;
  hourly: WeatherHourly;
  timezone: string;
  selectedDay: number;
  onSelectDay: (index: number) => void;
  tempUnit: 'C' | 'F';
}

export function Forecast({
  daily,
  hourly,
  timezone,
  selectedDay,
  onSelectDay,
  tempUnit,
}: ForecastProps) {
  const selectedDate = daily.time[selectedDay];

  const hourlyForDay = hourly.time
    .map((t, i) => ({ time: t, temp: hourly.temperature_2m[i], code: hourly.weather_code[i], precip: hourly.precipitation_probability[i] }))
    .filter((h) => h.time.startsWith(selectedDate));

  return (
    <section className="forecast" aria-label="5-day forecast">
      <h2 className="section-title">5-Day Forecast</h2>

      <div className="forecast__days" role="tablist">
        {daily.time.map((date, i) => {
          const info = getWeatherInfo(daily.weather_code[i]);
          const today = isToday(date, timezone);

          return (
            <button
              key={date}
              type="button"
              role="tab"
              aria-selected={selectedDay === i}
              className={`forecast__day${selectedDay === i ? ' forecast__day--active' : ''}`}
              onClick={() => onSelectDay(i)}
            >
              <span className="forecast__day-name">{today ? 'Today' : formatDayName(date, timezone)}</span>
              <span className="forecast__day-icon" aria-hidden="true">
                {info.icon}
              </span>
              <span className="forecast__day-temps">
                <span className="forecast__day-high">{formatTemp(daily.temperature_2m_max[i], tempUnit)}</span>
                <span className="forecast__day-low">{formatTemp(daily.temperature_2m_min[i], tempUnit)}</span>
              </span>
              {daily.precipitation_sum[i] > 0 && (
                <span className="forecast__day-rain">💧 {daily.precipitation_sum[i].toFixed(1)}mm</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="forecast__selected-details">
        <div className="forecast__summary">
          <div className="forecast__summary-item">
            <span className="forecast__summary-label">Max Wind</span>
            <span className="forecast__summary-value">
              {Math.round(daily.wind_speed_10m_max[selectedDay])} km/h
            </span>
          </div>
          <div className="forecast__summary-item">
            <span className="forecast__summary-label">Max UV</span>
            <span className="forecast__summary-value">
              {daily.uv_index_max[selectedDay].toFixed(1)}
            </span>
          </div>
          <div className="forecast__summary-item">
            <span className="forecast__summary-label">Sunrise</span>
            <span className="forecast__summary-value">
              {new Date(daily.sunrise[selectedDay]).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: timezone,
              })}
            </span>
          </div>
          <div className="forecast__summary-item">
            <span className="forecast__summary-label">Sunset</span>
            <span className="forecast__summary-value">
              {new Date(daily.sunset[selectedDay]).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: timezone,
              })}
            </span>
          </div>
        </div>

        <div className="hourly-scroll">
          <h3 className="hourly-scroll__title">Hourly</h3>
          <div className="hourly-scroll__track">
            {hourlyForDay.map((h) => {
              const info = getWeatherInfo(h.code);
              const hour = new Date(h.time).toLocaleTimeString('en-US', {
                hour: 'numeric',
                timeZone: timezone,
              });

              return (
                <div key={h.time} className="hourly-card">
                  <span className="hourly-card__time">{hour}</span>
                  <span className="hourly-card__icon" aria-hidden="true">
                    {info.icon}
                  </span>
                  <span className="hourly-card__temp">{formatTemp(h.temp, tempUnit)}</span>
                  {h.precip > 0 && (
                    <span className="hourly-card__precip">{h.precip}%</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
