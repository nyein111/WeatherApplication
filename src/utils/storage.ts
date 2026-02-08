// Simple in-memory storage (can be extended with AsyncStorage if needed)
// To use AsyncStorage, install @react-native-async-storage/async-storage
// and replace this implementation

import type {WeatherAPI, TemperatureUnit} from '../types/weather';

let storedSettings: {
  preferredAPI: WeatherAPI;
  temperatureUnit: TemperatureUnit;
} = {
  preferredAPI: 'openweathermap',
  temperatureUnit: 'celsius',
};

export const getStoredSettings = async (): Promise<{
  preferredAPI: WeatherAPI;
  temperatureUnit: TemperatureUnit;
}> => {
  return storedSettings;
};

export const savePreferredAPI = async (api: WeatherAPI): Promise<void> => {
  storedSettings.preferredAPI = api;
};

export const saveTemperatureUnit = async (unit: TemperatureUnit): Promise<void> => {
  storedSettings.temperatureUnit = unit;
};
