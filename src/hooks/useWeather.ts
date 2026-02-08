import {useState, useCallback, useRef, useEffect} from 'react';
import type {WeatherData, WeatherAPI, TemperatureUnit, Location} from '../types/weather';
import {fetchWeatherWithFallback} from '../services/weatherAPIs';
import {getCurrentLocation, requestLocationPermission} from '../utils/locationService';

interface UseWeatherReturn {
  weatherData: WeatherData | null;
  loading: boolean;
  error: string | null;
  currentAPI: WeatherAPI;
  fetchWeatherByCity: (city: string) => Promise<void>;
  fetchWeatherByLocation: () => Promise<void>;
  refreshWeather: () => Promise<void>;
}

export const useWeather = (
  preferredAPI: WeatherAPI,
  temperatureUnit: TemperatureUnit,
): UseWeatherReturn => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAPI, setCurrentAPI] = useState<WeatherAPI>(preferredAPI);
  
  const lastQueryRef = useRef<string | Location | null>(null);
  const isCurrentLocationRef = useRef<boolean>(true);
  const baseTemperatureRef = useRef<number | null>(null); // Store temperature in Celsius

  const convertTemperature = useCallback((temp: number, unit: TemperatureUnit): number => {
    if (unit === 'fahrenheit') {
      return Math.round((temp * 9) / 5 + 32);
    }
    return temp;
  }, []);

  // Update temperature when unit changes
  useEffect(() => {
    if (weatherData && baseTemperatureRef.current !== null) {
      const convertedTemp = convertTemperature(baseTemperatureRef.current, temperatureUnit);
      setWeatherData(prev => prev ? {...prev, temperature: convertedTemp} : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [temperatureUnit]);

  const fetchWeather = useCallback(
    async (query: string | Location, isLocation: boolean = false) => {
      setLoading(true);
      setError(null);
      isCurrentLocationRef.current = isLocation;
      lastQueryRef.current = query;

      try {
        const response = await fetchWeatherWithFallback(query, preferredAPI);
        
        if (response.success && response.data) {
          // Store base temperature in Celsius
          baseTemperatureRef.current = response.data.temperature;
          const convertedTemp = convertTemperature(response.data.temperature, temperatureUnit);
          setWeatherData({
            ...response.data,
            temperature: convertedTemp,
          });
          setCurrentAPI(preferredAPI);
        } else {
          setError(response.error || 'Failed to fetch weather data');
        }
      } catch (err) {
        setError((err as Error).message || 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    },
    [preferredAPI, temperatureUnit, convertTemperature],
  );

  const fetchWeatherByCity = useCallback(
    async (city: string) => {
      await fetchWeather(city, false);
    },
    [fetchWeather],
  );

  const fetchWeatherByLocation = useCallback(async () => {
    try {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        setError('Location permission denied');
        return;
      }

      const location = await getCurrentLocation();
      await fetchWeather(location, true);
    } catch (err) {
      setError((err as Error).message || 'Failed to get location');
    }
  }, [fetchWeather]);

  const refreshWeather = useCallback(async () => {
    if (lastQueryRef.current) {
      if (isCurrentLocationRef.current) {
        await fetchWeatherByLocation();
      } else {
        await fetchWeatherByCity(lastQueryRef.current as string);
      }
    } else {
      await fetchWeatherByLocation();
    }
  }, [fetchWeatherByCity, fetchWeatherByLocation]);

  return {
    weatherData,
    loading,
    error,
    currentAPI,
    fetchWeatherByCity,
    fetchWeatherByLocation,
    refreshWeather,
  };
};
