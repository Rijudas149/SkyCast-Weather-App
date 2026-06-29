import { useCallback, useState } from 'react';
import { fetchWeatherForLocation } from '../services/weatherApi';
import type { AirQualityData, LocationSelection, WeatherData } from '../types/weather';

const LOCATION_KEY = 'weather-app-location';

interface WeatherState {
  weather: WeatherData | null;
  airQuality: AirQualityData | null;
  loading: boolean;
  error: string | null;
}

export function useWeather() {
  const [location, setLocation] = useState<LocationSelection | null>(null);

  const [state, setState] = useState<WeatherState>({
    weather: null,
    airQuality: null,
    loading: false,
    error: null,
  });

  const [selectedDay, setSelectedDay] = useState(0);

  const loadWeather = useCallback(async (loc: LocationSelection) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { weather, airQuality } = await fetchWeatherForLocation(loc);
      setState({ weather, airQuality, loading: false, error: null });
      setSelectedDay(0);
      localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
    } catch (err) {
      setState((s) => ({
        ...s,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load weather data',
      }));
    }
  }, []);

  const selectLocation = useCallback(
    (loc: LocationSelection) => {
      setLocation(loc);
      void loadWeather(loc);
    },
    [loadWeather],
  );

  const reset = useCallback(() => {
    setLocation(null);
    setSelectedDay(0);
    setState({
      weather: null,
      airQuality: null,
      loading: false,
      error: null,
    });
    localStorage.removeItem(LOCATION_KEY);
  }, []);

  const retry = useCallback(() => {
    if (location) void loadWeather(location);
  }, [location, loadWeather]);

  return {
    location,
    ...state,
    selectedDay,
    setSelectedDay,
    selectLocation,
    reset,
    retry,
  };
}
