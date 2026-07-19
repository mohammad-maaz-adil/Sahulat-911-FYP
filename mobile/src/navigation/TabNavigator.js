// ============================================
// Sahulat 911 - Tab Navigator
// Bottom tabs: Home | Reports | Alerts | Profile
// Matches design: dark tab bar, red active accent
// ============================================

import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Accelerometer } from 'expo-sensors';
import { useNavigation, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSocket } from '../services/socketService';
import { sendLocalNotification, requestNotificationPermissions } from '../utils/notifications';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createSOSIncident } from '../services/incidentService';
import { getCurrentLocation, DEFAULT_LOCATION } from '../utils/location';
import { useAuth } from '../context/AuthContext';

// Screens
import HomeScreen from '../screens/home/HomeScreen';
import PersonnelHomeScreen from '../screens/personnel/PersonnelHomeScreen';
import ActiveMissionScreen from '../screens/personnel/ActiveMissionScreen';
import SOSScreen from '../screens/home/SOSScreen';
import SafeJourneyScreen from '../screens/home/SafeJourneyScreen';
import SafeCheckInScreen from '../screens/home/SafeCheckInScreen';
import FamilySafetyCircleScreen from '../screens/home/FamilySafetyCircleScreen';
import CategoryScreen from '../screens/incidents/CategoryScreen';
import NatureScreen from '../screens/incidents/NatureScreen';
import SeverityScreen from '../screens/incidents/SeverityScreen';
import LocationScreen from '../screens/incidents/LocationScreen';
import ConfirmationScreen from '../screens/incidents/ConfirmationScreen';
import SubmittedScreen from '../screens/incidents/SubmittedScreen';
import SOSDetailsScreen from '../screens/incidents/SOSDetailsScreen';
import HistoryScreen from '../screens/history/HistoryScreen';
import PersonnelReportsScreen from '../screens/personnel/PersonnelReportsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import CommunicationScreen from '../screens/personnel/CommunicationScreen';
import AlertsScreen from '../screens/alerts/AlertsScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import MissionDetailsScreen from '../screens/personnel/MissionDetailsScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import EmergencyContactsScreen from '../screens/profile/EmergencyContactsScreen';
import NotificationPreferencesScreen from '../screens/profile/NotificationPreferencesScreen';
import ChangePasswordScreen from '../screens/profile/ChangePasswordScreen';
import TermsOfServiceScreen from '../screens/profile/TermsOfServiceScreen';
import AboutScreen from '../screens/profile/AboutScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

// Common Stack Options
const stackScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right',
};

// ---- Home Stack (Home → SOS / Category → Confirmation) ----
const HomeStackNavigator = () => {
  const { user } = useAuth();
  const isPersonnel = user && user.role !== 'CITIZEN' && user.role !== 'PENDING';

  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen name="HomeMain" component={isPersonnel ? PersonnelHomeScreen : HomeScreen} />
      <HomeStack.Screen name="Alerts" component={AlertsScreen} options={{ animation: 'fade' }} />
      <HomeStack.Screen name="ActiveMission" component={ActiveMissionScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <HomeStack.Screen name="MissionDetails" component={MissionDetailsScreen} />
      <HomeStack.Screen name="SOS" component={SOSScreen} options={{ animation: 'fade' }} />
      <HomeStack.Screen name="SafeJourney" component={SafeJourneyScreen} options={{ animation: 'slide_from_bottom' }} />
      <HomeStack.Screen name="SafeCheckIn" component={SafeCheckInScreen} />
      <HomeStack.Screen name="FamilySafetyCircle" component={FamilySafetyCircleScreen} />
      <HomeStack.Screen name="Category" component={CategoryScreen} />
      <HomeStack.Screen name="Nature" component={NatureScreen} />
      <HomeStack.Screen name="Severity" component={SeverityScreen} />
      <HomeStack.Screen name="Location" component={LocationScreen} />
      <HomeStack.Screen name="Confirmation" component={ConfirmationScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <HomeStack.Screen name="Submitted" component={SubmittedScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <HomeStack.Screen name="SOSDetails" component={SOSDetailsScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <HomeStack.Screen name="Settings" component={SettingsScreen} />
      <HomeStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <HomeStack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
      <HomeStack.Screen name="About" component={AboutScreen} />
    </HomeStack.Navigator>
  );
};

// 2. History Stack
const HistoryStackNavigator = () => {
  return (
    <HistoryStack.Navigator screenOptions={stackScreenOptions}>
      <HistoryStack.Screen name="HistoryMain" component={HistoryScreen} />
      {/* Reusing ConfirmationScreen to show dispatch details */}
      <HistoryStack.Screen name="Confirmation" component={ConfirmationScreen} />
    </HistoryStack.Navigator>
  );
};

// 2b. Personnel Reports Stack
const PersonnelReportsStackNavigator = () => {
  return (
    <HistoryStack.Navigator screenOptions={stackScreenOptions}>
      <HistoryStack.Screen name="HistoryMain" component={PersonnelReportsScreen} />
      <HistoryStack.Screen name="MissionDetails" component={MissionDetailsScreen} />
    </HistoryStack.Navigator>
  );
};

// 3. Profile Stack
const ProfileStackNavigator = () => {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} />
      <ProfileStack.Screen name="EmergencyContacts" component={EmergencyContactsScreen} />
      <ProfileStack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} />
    </ProfileStack.Navigator>
  );
};

// ---- Global Shake Listener (APK-optimized) ----
// The accelerometer listener stays active as long as the app process is alive.
// If a shake is detected while the app is backgrounded, it directly submits an SOS
// and sends a notification instead of trying to navigate.
const GlobalShakeListener = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  React.useEffect(() => {
    if (Platform.OS === 'web') return;

    let subscription = null;
    let lastShakeTime = 0;
    let appState = 'active';

    // Track app state to decide shake behavior
    const handleAppStateChange = (nextState) => {
      appState = nextState;
    };

    const { AppState: RNAppState } = require('react-native');
    const appStateSubscription = RNAppState.addEventListener('change', handleAppStateChange);

    // Set update interval to 100ms
    Accelerometer.setUpdateInterval(100);

    subscription = Accelerometer.addListener(async (accelerometerData) => {
      const { x, y, z } = accelerometerData;
      // Calculate magnitude of acceleration (G-force)
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      // Threshold for a violent shake is usually > 2.5G
      if (magnitude > 2.5 && user?.role === 'CITIZEN') {
        const now = Date.now();
        // Prevent multiple triggers within 5 seconds
        if (now - lastShakeTime > 5000) {
          lastShakeTime = now;

          if (appState === 'active') {
            // App is in foreground — navigate to SOS screen
            try {
              navigation.navigate('MainApp', {
                screen: 'Home',
                params: {
                  screen: 'SOS'
                }
              });
            } catch (err) {
              console.error('Shake SOS Navigation Error', err);
            }
          } else {
            // App is backgrounded — directly submit SOS without navigation
            try {
              const loc = await getCurrentLocation().catch(() => DEFAULT_LOCATION);
              const result = await createSOSIncident({
                type: 'EMERGENCY',
                reporterName: user?.fullName || 'Unknown',
                reporterPhone: user?.phoneNumber || 'N/A',
                location: loc?.address || 'Unknown',
                coordinates: loc?.coordinates || DEFAULT_LOCATION.coordinates,
                description: '🚨 SOS EMERGENCY — Triggered via Panic Shake (background). Sent via Sahulat 911.',
              });

              // Send a notification so the user knows SOS was sent
              sendLocalNotification(
                '🚨 SOS Dispatched',
                'Emergency SOS was triggered via Panic Shake and dispatched to the command center.',
                { incidentId: result?.data?.id || result?.data?._id }
              );
            } catch (err) {
              console.error('Background Shake SOS Error', err);
              sendLocalNotification(
                '⚠️ SOS Failed',
                'Panic Shake detected but could not dispatch SOS. Please open the app and try again.',
              );
            }
          }
        }
      }
    });

    return () => {
      if (subscription) subscription.remove();
      if (appStateSubscription) appStateSubscription.remove();
    };
  }, [navigation, user]);

  return null; // Silent global listener
};

// ---- Global Socket Listener for Notifications ----
const GlobalSocketListener = () => {
  const { user } = useAuth();

  React.useEffect(() => {
    if (Platform.OS === 'web') return;

    const setupNotifications = async () => {
      await requestNotificationPermissions();
    };
    setupNotifications();

    const socket = getSocket();
    if (!socket || !user) return;

    const handleStatusUpdated = async (data) => {
      try {
        // Check preferences
        const storedPrefs = await AsyncStorage.getItem('notificationPreferences');
        const prefs = storedPrefs ? JSON.parse(storedPrefs) : { incidentUpdates: true };
        
        if (prefs.incidentUpdates) {
          sendLocalNotification(
            'SOS Status Update',
            `Your incident status is now: ${data.status.toUpperCase()}`,
            { incidentId: data.incidentId, status: data.status }
          );
        }
      } catch (err) {
        console.error('Error handling notification:', err);
      }
    };

    socket.on('incidentStatusChanged', handleStatusUpdated);

    return () => {
      socket.off('incidentStatusChanged', handleStatusUpdated);
    };
  }, [user]);

  return null;
};

// ---- Tab Navigator ----
const TabNavigator = () => {
  const { colors, fonts, shadows, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route);
        // Only hide on specific sub-screens
        const hiddenRoutes = [
          'Confirmation', 'SOS', 'SafeJourney', 'SafeCheckIn', 'FamilySafetyCircle',
          'Category', 'Nature', 'Severity', 'Location', 'Submitted', 'SOSDetails',
          'ActiveMission', 'MissionDetails', 'Settings', 'ChangePassword', 'TermsOfService', 'About',
          'EditProfile', 'EmergencyContacts', 'NotificationPreferences'
        ];
        const isMainScreen = !hiddenRoutes.includes(routeName);

        return {
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ focused, color, size }) => {
            // Override focused state if we are in a sub-screen
            const actuallyFocused = focused && isMainScreen;
            // Override color if not actually focused
            const actualColor = actuallyFocused ? color : colors.textMuted;

            let iconName;
            if (route.name === 'Home') iconName = actuallyFocused ? 'home' : 'home-outline';
            else if (route.name === 'Reports') iconName = actuallyFocused ? 'file-document' : 'file-document-outline';
            else if (route.name === 'Comm') iconName = actuallyFocused ? 'radio' : 'radio'; // Using radio or message icon
            else if (route.name === 'Alerts') iconName = actuallyFocused ? 'bell' : 'bell-outline';
            else if (route.name === 'Profile') iconName = actuallyFocused ? 'account' : 'account-outline';

            return (
              <View style={actuallyFocused ? [styles.activeIconBg, { backgroundColor: `${colors.accent}18` }] : null}>
                <MaterialCommunityIcons name={iconName} size={actuallyFocused ? 24 : size} color={actualColor} />
              </View>
            );
          },
          tabBarActiveTintColor: isMainScreen ? colors.accent : colors.textMuted,
          tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: fonts.xs,
          fontWeight: fonts.semibold,
          marginTop: -2,
        },
        tabBarStyle: isMainScreen ? {
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 12 : 10,
          left: 20,
          right: 20,
          backgroundColor: isDark
            ? 'rgba(20, 16, 16, 0.92)'
            : 'rgba(255, 255, 255, 0.92)',
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0,0,0,0.06)',
          borderRadius: 30,
          height: Platform.OS === 'ios' ? 70 : 64,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          elevation: 10, // Increased to prevent being hidden by content with shadows
          zIndex: 10,    // Added zIndex for iOS/Android layering
          ...shadows.md,
        } : { display: 'none' },
      };
    }}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      {user?.role === 'CITIZEN' || !user ? (
        <Tab.Screen name="Reports" component={HistoryStackNavigator} />
      ) : (
        <Tab.Screen name="Reports" component={PersonnelReportsStackNavigator} />
      )}
      {user?.role === 'CITIZEN' || !user ? (
        <Tab.Screen name="Alerts" component={AlertsScreen} options={{ tabBarLabel: 'Alerts' }} />
      ) : (
        <Tab.Screen name="Comm" component={CommunicationScreen} options={{ tabBarLabel: 'Chat' }} />
      )}
      <Tab.Screen name="Profile" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
};

// Wrap the TabNavigator so we have access to the Navigation container
const TabNavigatorWithShake = () => (
  <>
    <GlobalShakeListener />
    <GlobalSocketListener />
    <TabNavigator />
  </>
);

const styles = StyleSheet.create({
  activeIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TabNavigatorWithShake;
