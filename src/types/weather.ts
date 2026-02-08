export type TemperatureUnit = 'celsius' | 'fahrenheit';

export type WeatherAPI = 'openweathermap' | 'weatherstack' | 'climacell';

export interface WeatherData {
  temperature: number;
  city: string;
  country: string;
  description: string;
  humidity?: number;
  windSpeed?: number;
  icon?: string;
}

export interface WeatherAPIResponse {
  success: boolean;
  data?: WeatherData;
  error?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface AppSettings {
  preferredAPI: WeatherAPI;
  temperatureUnit: TemperatureUnit;
}
