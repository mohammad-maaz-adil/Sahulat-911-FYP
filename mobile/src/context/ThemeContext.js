import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from '../utils/storage';
import { getColors, getGradients, FONTS, SPACING, RADIUS, SHADOWS, ANIMATION } from '../utils/theme';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark as per original

  useEffect(() => {
    // Load saved theme preference on start
    const loadTheme = async () => {
      try {
        const savedTheme = await SecureStore.getItemAsync('app_theme');
        if (savedTheme) {
          setIsDarkMode(savedTheme === 'dark');
        } else {
          // Force dark mode by default, ignoring OS light/dark mode settings
          setIsDarkMode(true);
        }
      } catch (error) {
        console.error('Failed to load theme preference', error);
      }
    };
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    try {
      const newTheme = !isDarkMode;
      setIsDarkMode(newTheme);
      await SecureStore.setItemAsync('app_theme', newTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Failed to save theme preference', error);
    }
  };

  const currentColors = getColors(isDarkMode);
  const currentGradients = getGradients(currentColors, isDarkMode);

  const theme = {
    colors: currentColors,
    gradients: currentGradients,
    isDark: isDarkMode,
    toggleTheme,
    fonts: FONTS,
    spacing: SPACING,
    radius: RADIUS,
    shadows: SHADOWS,
    animation: ANIMATION,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
