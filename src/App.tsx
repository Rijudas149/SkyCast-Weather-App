import { useCallback, useEffect, useState } from 'react';
import { CurrentWeather } from './components/CurrentWeather';
import { Forecast } from './components/Forecast';
import { LiveClock } from './components/LiveClock';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SearchBar } from './components/SearchBar';
import { ThemeToggle } from './components/ThemeToggle';
import { WeatherDetails } from './components/WeatherDetails';
import { WeatherBackground } from './components/WeatherBackground';
import { useTheme } from './hooks/useTheme';
import { useWeather } from './hooks/useWeather';
import { resolveLocationFromCoords } from './services/weatherApi';
import { formatLocationName } from './utils/formatters';
import { getWeatherInfo } from './utils/weatherCodes';
import './App.css';

function App() {
  const { theme, toggleTheme } = useTheme();
  const { location, weather, airQuality, loading, error, selectedDay, setSelectedDay, selectLocation, reset, retry } =
    useWeather();
  const [geolocating, setGeolocating] = useState(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>(() => {
    const stored = localStorage.getItem('weather-app-temp-unit');
    return stored === 'F' ? 'F' : 'C';
  });

  const windUnit = tempUnit === 'F' ? 'mph' : 'kmh';

  useEffect(() => {
    localStorage.setItem('weather-app-temp-unit', tempUnit);
  }, [tempUnit]);

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) return;

    setGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const loc = await resolveLocationFromCoords(latitude, longitude);
          selectLocation(loc);
        } finally {
          setGeolocating(false);
        }
      },
      () => setGeolocating(false),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, [selectLocation]);

  const mood = weather ? getWeatherInfo(weather.current.weather_code).mood : 'clear';
  const isNight = weather ? weather.current.is_day === 0 : false;
  const locationLabel = location
    ? formatLocationName(location.name, location.admin1, location.country, location.postcode)
    : undefined;

  return (
    <div
      className={`app app--${mood}${isNight ? ' app--night' : ''}`}
      data-loading={loading || undefined}
    >
      {weather && (
        <WeatherBackground
          mood={mood}
          isNight={isNight}
          weatherCode={weather.current.weather_code}
        />
      )}

      {!weather && (
        <div className="app__bg" aria-hidden="true">
          <div className="app__bg-layer app__bg-layer--fallback" />
        </div>
      )}

      <header className="app__header">
        <div className="app__brand">
          <span className="app__logo" aria-hidden="true">
            ⛅
          </span>
          <div>
            <h1 className="app__title">SkyCast</h1>
            <p className="app__subtitle">Live weather worldwide</p>
          </div>
        </div>
        <div className="app__header-actions">
          {weather && (
            <button type="button" className="refresh-btn" onClick={reset} title="Reset app">
              🔄
            </button>
          )}
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="app__main">
        <SearchBar
          onSelect={selectLocation}
          onGeolocate={handleGeolocate}
          geolocating={geolocating}
          currentLocation={location?.name}
        />

        <LiveClock locationTimezone={weather?.timezone} locationName={location?.name} />

        {error && (
          <div className="error-banner" role="alert">
            <span>⚠️ {error}</span>
            <button type="button" onClick={retry}>
              Retry
            </button>
          </div>
        )}

        {loading && !weather && <LoadingSpinner />}

        {weather && airQuality && location && (
          <div className="app__content" key={`${location.latitude}-${location.longitude}`}>
            <CurrentWeather
              current={weather.current}
              locationName={locationLabel!}
              tempUnit={tempUnit}
              onToggleUnit={() => setTempUnit((u) => (u === 'C' ? 'F' : 'C'))}
            />

            <WeatherDetails current={weather.current} airQuality={airQuality.current} windUnit={windUnit} />

            <Forecast
              daily={weather.daily}
              hourly={weather.hourly}
              timezone={weather.timezone}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              tempUnit={tempUnit}
            />
          </div>
        )}

        {!loading && !weather && !error && (
          <div className="welcome-panel">
            <div className="welcome-panel__icon">🌍</div>
            <h2>Welcome to SkyCast</h2>
            <p>Search for a city or use your location to see live weather, forecasts, and air quality.</p>
            <button type="button" className="welcome-panel__btn" onClick={handleGeolocate} disabled={geolocating}>
              {geolocating ? 'Detecting location...' : '📍 Use My Location'}
            </button>
          </div>
        )}
      </main>

      <footer className="app__footer">
        <p>
          Weather data by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
