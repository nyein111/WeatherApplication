import React, {useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import type {WeatherAPI, TemperatureUnit} from '../types/weather';

interface SettingsScreenProps {
  preferredAPI: WeatherAPI;
  temperatureUnit: TemperatureUnit;
  onAPIChange: (api: WeatherAPI) => void;
  onUnitChange: (unit: TemperatureUnit) => void;
  onClose: () => void;
}

const API_OPTIONS: {value: WeatherAPI; label: string}[] = [
  {value: 'weatherstack', label: 'Weatherstack'},
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferredAPI,
  temperatureUnit,
  onAPIChange,
  onUnitChange,
  onClose,
}) => {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, fadeAnim]);

  const handleAPIChange = (api: WeatherAPI) => {
    onAPIChange(api);
    // Animation feedback
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weather API</Text>
          <Text style={styles.sectionDescription}>
            Weatherstack API is currently configured and active.
          </Text>
          {API_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.option,
                preferredAPI === option.value && styles.optionSelected,
              ]}
              onPress={() => handleAPIChange(option.value)}>
              <Text
                style={[
                  styles.optionText,
                  preferredAPI === option.value && styles.optionTextSelected,
                ]}>
                {option.label}
              </Text>
              {preferredAPI === option.value && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Temperature Unit</Text>
          <View style={styles.unitContainer}>
            <TouchableOpacity
              style={[
                styles.unitButton,
                temperatureUnit === 'celsius' && styles.unitButtonSelected,
              ]}
              onPress={() => onUnitChange('celsius')}>
              <Text
                style={[
                  styles.unitButtonText,
                  temperatureUnit === 'celsius' &&
                    styles.unitButtonTextSelected,
                ]}>
                Celsius (°C)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.unitButton,
                temperatureUnit === 'fahrenheit' && styles.unitButtonSelected,
              ]}
              onPress={() => onUnitChange('fahrenheit')}>
              <Text
                style={[
                  styles.unitButtonText,
                  temperatureUnit === 'fahrenheit' &&
                    styles.unitButtonTextSelected,
                ]}>
                Fahrenheit (°F)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  optionTextSelected: {
    fontWeight: '600',
    color: '#2196F3',
  },
  checkmark: {
    fontSize: 20,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  unitContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  unitButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  unitButtonSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  unitButtonText: {
    fontSize: 16,
    color: '#333',
  },
  unitButtonTextSelected: {
    fontWeight: '600',
    color: '#2196F3',
  },
});
