import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import type {WeatherData, TemperatureUnit} from '../types/weather';

interface WeatherDisplayProps {
  weatherData: WeatherData | null;
  temperatureUnit: TemperatureUnit;
  onUnitToggle: () => void;
  loading: boolean;
}

const {width} = Dimensions.get('window');

export const WeatherDisplay: React.FC<WeatherDisplayProps> = ({
  weatherData,
  temperatureUnit,
  onUnitToggle,
  loading,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const unitAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (weatherData && !loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);
      slideAnim.setValue(50);
    }
  }, [weatherData, loading, fadeAnim, scaleAnim, slideAnim]);

  useEffect(() => {
    Animated.sequence([
      Animated.timing(unitAnim, {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(unitAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [temperatureUnit, unitAnim]);

  if (!weatherData) {
    return (
      <View style={styles.container}>
        <Text style={styles.placeholderText}>
          {loading
            ? 'Loading weather...'
            : 'Search for a city or use your location'}
        </Text>
      </View>
    );
  }

  const unitSymbol = temperatureUnit === 'celsius' ? '°C' : '°F';

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{scale: scaleAnim}, {translateY: slideAnim}],
        },
      ]}>
      <View style={styles.content}>
        <Text style={styles.cityName}>
          {weatherData.city}
          {weatherData.country && `, ${weatherData.country}`}
        </Text>

        <TouchableOpacity
          onPress={onUnitToggle}
          activeOpacity={0.7}
          style={styles.temperatureContainer}>
          <Animated.Text
            style={[
              styles.temperature,
              {
                transform: [{scale: unitAnim}],
              },
            ]}>
            {weatherData.temperature}
            <Text style={styles.unit}>{unitSymbol}</Text>
          </Animated.Text>
        </TouchableOpacity>

        <Text style={styles.description}>
          {weatherData.description.charAt(0).toUpperCase() +
            weatherData.description.slice(1)}
        </Text>

        {(weatherData.humidity !== undefined ||
          weatherData.windSpeed !== undefined) && (
          <View style={styles.detailsContainer}>
            {weatherData.humidity !== undefined && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Humidity</Text>
                <Text style={styles.detailValue}>{weatherData.humidity}%</Text>
              </View>
            )}
            {weatherData.windSpeed !== undefined && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Wind Speed</Text>
                <Text style={styles.detailValue}>
                  {weatherData.windSpeed} m/s
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  placeholderText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  cityName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 20,
    textAlign: 'center',
  },
  temperatureContainer: {
    marginVertical: 20,
  },
  temperature: {
    fontSize: 80,
    fontWeight: '300',
    color: '#2196F3',
    textAlign: 'center',
  },
  unit: {
    fontSize: 60,
    fontWeight: '200',
  },
  description: {
    fontSize: 20,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 40,
    paddingTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
});
