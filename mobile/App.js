// ============================================
// Sahulat 911 - App Entry Point
// Root component with providers
// ============================================

import React from 'react';
import { StatusBar, LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreenModule from 'expo-splash-screen';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppProvider } from './src/context/AppContext';
import { SocketProvider } from './src/context/SocketContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import { startOfflineSyncWatcher } from './src/services/incidentService';
import InAppNotification from './src/components/common/InAppNotification';

import ErrorBoundary from './src/components/common/ErrorBoundary';

// Keep native splash screen visible until React app is ready
SplashScreenModule.preventAutoHideAsync().catch(() => {});

// Handle unhandled promise rejections globally
const isHermes = () => !!global.HermesInternal;
if (typeof ErrorUtils !== 'undefined') {
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.error('Unhandled Global Error:', error);
  });
}

// Suppress known non-critical warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

const AppContent = () => {
  const { colors, isDark } = useTheme();
  const { isLoading } = useAuth();

  React.useEffect(() => {
    // Start background task to retry offline SOS requests
    startOfflineSyncWatcher();
  }, []);

  // Hide native splash screen once auth state is resolved
  React.useEffect(() => {
    if (!isLoading) {
      SplashScreenModule.hideAsync().catch(() => {});
    }
  }, [isLoading]);

  return (
    <>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
        translucent={false}
      />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom', 'left', 'right']}>
        <InAppNotification />
        <ErrorBoundary>
          <NavigationContainer
            theme={{
              dark: isDark,
              colors: {
                primary: colors.accent,
                background: colors.background,
                card: colors.surface,
                text: colors.text,
                border: colors.border,
                notification: colors.secondary,
              },
              fonts: {
                regular: { fontFamily: 'System', fontWeight: '400' },
                medium: { fontFamily: 'System', fontWeight: '500' },
                bold: { fontFamily: 'System', fontWeight: '700' },
                heavy: { fontFamily: 'System', fontWeight: '800' },
              },
            }}
          >
            <AppNavigator />
          </NavigationContainer>
        </ErrorBoundary>
      </SafeAreaView>
    </>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <SocketProvider>
              <AppContent />
            </SocketProvider>
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

export default App;
