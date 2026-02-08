import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  StatusBar,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  Text,
  Animated,
} from 'react-native';
import {useWeather} from './hooks/useWeather';
import {WeatherDisplay} from './components/WeatherDisplay';
import {SearchBar} from './components/SearchBar';
import {SettingsScreen} from './components/SettingsScreen';
import {
  getStoredSettings,
  savePreferredAPI,
  saveTemperatureUnit,
} from './utils/storage';
import type {WeatherAPI, TemperatureUnit} from './types/weather';
// import codePush from 'react-native-code-push';

const App: React.FC = () => {
  const [preferredAPI, setPreferredAPI] = useState<WeatherAPI>('weatherstack');
  const [temperatureUnit, setTemperatureUnit] =
    useState<TemperatureUnit>('celsius');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const settingsButtonAnim = useMemo(() => new Animated.Value(1), []);

  const {
    weatherData,
    loading,
    error,
    currentAPI,
    fetchWeatherByCity,
    fetchWeatherByLocation,
    refreshWeather,
  } = useWeather(preferredAPI, temperatureUnit);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getStoredSettings();
      setPreferredAPI(settings.preferredAPI);
      setTemperatureUnit(settings.temperatureUnit);
    };
    loadSettings();
  }, []);

  useEffect(() => {
    // Fetch weather for current location on mount
    fetchWeatherByLocation();
  }, [fetchWeatherByLocation]);

  useEffect(() => {
    // Re-fetch weather when API changes (unit change is handled by the hook)
    if (weatherData) {
      refreshWeather();
    }
  }, [preferredAPI]);

  useEffect(() => {
    // Orientation.lockToLandscapeLeft();
    const checkForUpdates = async () => {
      try {
        await codePush.sync({
          installMode: codePush.InstallMode.IMMEDIATE,
          updateDialog: true, // Show a dialog when there is an update
        });
      } catch (error) {
        console.log('CodePush sync error:', error);
      }
    };
    checkForUpdates();
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshWeather();
    setRefreshing(false);
  }, [refreshWeather]);

  const handleUnitToggle = useCallback(() => {
    const newUnit: TemperatureUnit =
      temperatureUnit === 'celsius' ? 'fahrenheit' : 'celsius';
    setTemperatureUnit(newUnit);
    saveTemperatureUnit(newUnit);
  }, [temperatureUnit]);

  const handleAPIChange = useCallback((api: WeatherAPI) => {
    setPreferredAPI(api);
    savePreferredAPI(api);
  }, []);

  const handleSettingsPress = useCallback(() => {
    Animated.sequence([
      Animated.timing(settingsButtonAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(settingsButtonAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    setShowSettings(true);
  }, [settingsButtonAnim]);

  const handleSearch = useCallback(
    async (city: string) => {
      await fetchWeatherByCity(city);
    },
    [fetchWeatherByCity],
  );

  const handleLocationPress = useCallback(async () => {
    setRefreshing(true);
    await fetchWeatherByLocation();
    setRefreshing(false);
  }, [fetchWeatherByLocation]);

  if (showSettings) {
    return (
      <SettingsScreen
        preferredAPI={preferredAPI}
        temperatureUnit={temperatureUnit}
        onAPIChange={handleAPIChange}
        onUnitChange={handleUnitToggle}
        onClose={() => setShowSettings(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Weather App</Text>
        <Animated.View style={{transform: [{scale: settingsButtonAnim}]}}>
          <TouchableOpacity
            onPress={handleSettingsPress}
            style={styles.settingsButton}>
            <Text style={styles.settingsButtonText}>⚙️</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <SearchBar
        onSearch={handleSearch}
        onLocationPress={handleLocationPress}
        loading={loading}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }>
        {/* {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorTitle}>Weather Data Unavailable</Text>
            <Text style={styles.errorText}>{error}</Text>
            {currentAPI && (
              <Text style={styles.errorSubtext}>Using API: {currentAPI}</Text>
            )}
          </View>
        )} */}

        <WeatherDisplay
          weatherData={weatherData}
          temperatureUnit={temperatureUnit}
          onUnitToggle={handleUnitToggle}
          loading={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsButtonText: {
    fontSize: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  errorContainer: {
    padding: 20,
    margin: 20,
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  errorIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 10,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E65100',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#BF360C',
    textAlign: 'left',
    marginBottom: 15,
    lineHeight: 20,
  },
  apiKeyInstructions: {
    marginTop: 10,
    padding: 15,
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFC107',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 10,
  },
  instructionsText: {
    fontSize: 12,
    color: '#E65100',
    lineHeight: 18,
    fontFamily: 'monospace',
  },
  errorSubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
});

// export default codePush(App);
export default App;
