import {API_KEYS} from '../config/apiKeys';
import type {WeatherAPI, WeatherData, WeatherAPIResponse, Location} from '../types/weather';

const convertKelvinToCelsius = (kelvin: number): number => {
  return Math.round(kelvin - 273.15);
};

const convertKelvinToFahrenheit = (kelvin: number): number => {
  return Math.round((kelvin - 273.15) * 9/5 + 32);
};

export const fetchWeatherFromOpenWeatherMap = async (
  query: string | Location,
): Promise<WeatherAPIResponse> => {
  try {
    const apiKey = API_KEYS.openweathermap;
    if (!apiKey || apiKey === 'YOUR_OPENWEATHERMAP_API_KEY' || apiKey.trim() === '') {
      return {success: false, error: 'OpenWeatherMap API key not configured. Please add your API key in src/config/apiKeys.ts'};
    }

    let url = '';
    if (typeof query === 'string') {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${apiKey}`;
    } else {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${query.latitude}&lon=${query.longitude}&appid=${apiKey}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (response.ok && data.main) {
      return {
        success: true,
        data: {
          temperature: convertKelvinToCelsius(data.main.temp),
          city: data.name,
          country: data.sys.country,
          description: data.weather[0]?.description || 'Unknown',
          humidity: data.main.humidity,
          windSpeed: data.wind?.speed,
          icon: data.weather[0]?.icon,
        },
      };
    }
    
    // Provide more specific error messages
    if (data.cod === 401) {
      return {success: false, error: 'OpenWeatherMap API key is invalid. Please check your API key.'};
    }
    if (data.cod === 404) {
      return {success: false, error: `Location not found: ${typeof query === 'string' ? query : 'coordinates'}`};
    }
    
    return {success: false, error: data.message || `OpenWeatherMap API error: ${data.cod || 'Unknown error'}`};
  } catch (error) {
    const errorMessage = (error as Error).message;
    if (errorMessage.includes('Network request failed') || errorMessage.includes('fetch')) {
      return {success: false, error: 'Network error: Please check your internet connection'};
    }
    return {success: false, error: `OpenWeatherMap error: ${errorMessage}`};
  }
};

export const fetchWeatherFromWeatherstack = async (
  query: string | Location,
): Promise<WeatherAPIResponse> => {
  try {
    const apiKey = API_KEYS.weatherstack;
    if (!apiKey || apiKey === 'YOUR_WEATHERSTACK_API_KEY' || apiKey.trim() === '') {
      return {success: false, error: 'Weatherstack API key not configured. Please add your API key in src/config/apiKeys.ts'};
    }

    let url = '';
    if (typeof query === 'string') {
      url = `https://api.weatherstack.com/current?access_key=${apiKey}&query=${encodeURIComponent(query)}`;
    } else {
      url = `https://api.weatherstack.com/current?access_key=${apiKey}&query=${query.latitude},${query.longitude}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (response.ok && data.current) {
      return {
        success: true,
        data: {
          temperature: data.current.temperature,
          city: data.location.name,
          country: data.location.country,
          description: data.current.weather_descriptions[0] || 'Unknown',
          humidity: data.current.humidity,
          windSpeed: data.current.wind_speed,
        },
      };
    }
    return {success: false, error: data.error?.info || 'Failed to fetch weather'};
  } catch (error) {
    return {success: false, error: (error as Error).message};
  }
};

export const fetchWeatherFromClimacell = async (
  query: string | Location,
): Promise<WeatherAPIResponse> => {
  try {
    const apiKey = API_KEYS.climacell;
    if (!apiKey || apiKey === 'YOUR_CLIMACELL_API_KEY') {
      return {success: false, error: 'API key not configured'};
    }

    // Note: Climacell API requires coordinates, so for city names we'd need geocoding
    // For simplicity, we'll only support location-based queries
    if (typeof query === 'string') {
      return {success: false, error: 'Climacell requires coordinates'};
    }

    const url = `https://api.tomorrow.io/v4/timelines?location=${query.latitude},${query.longitude}&fields=temperature&units=metric&apikey=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (response.ok && data.data?.timelines?.[0]?.intervals?.[0]) {
      const temp = data.data.timelines[0].intervals[0].values.temperature;
      return {
        success: true,
        data: {
          temperature: Math.round(temp),
          city: 'Current Location',
          country: '',
          description: 'Weather data',
        },
      };
    }
    return {success: false, error: 'Failed to fetch weather'};
  } catch (error) {
    return {success: false, error: (error as Error).message};
  }
};

const API_FUNCTIONS: Record<WeatherAPI, (query: string | Location) => Promise<WeatherAPIResponse>> = {
  openweathermap: fetchWeatherFromOpenWeatherMap,
  weatherstack: fetchWeatherFromWeatherstack,
  climacell: fetchWeatherFromClimacell,
};

export const fetchWeatherWithFallback = async (
  query: string | Location,
  preferredAPI: WeatherAPI,
): Promise<WeatherAPIResponse> => {
  // Only use Weatherstack API - other APIs are disabled
  const activeAPI: WeatherAPI = 'weatherstack';
  
  // If user selected a different API, use Weatherstack instead
  const apiToUse = activeAPI;
  
  const result = await API_FUNCTIONS[apiToUse](query);
  
  if (result.success) {
    return result;
  }
  
  // Return the error from Weatherstack
  return {
    success: false,
    error: result.error || 'Weatherstack API failed. Please check your internet connection and API key.',
  };
};
