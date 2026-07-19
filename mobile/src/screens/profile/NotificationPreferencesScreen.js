import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import HeaderBar from '../../components/common/HeaderBar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NotificationPreferencesScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();

  // In a real app, these would be loaded from AsyncStorage or Backend
  const [preferences, setPreferences] = useState({
    emergencyAlerts: true,
    incidentUpdates: true,
    systemMessages: true,
    safeJourney: true,
    soundEnabled: true,
    vibrationEnabled: true,
  });

  // Load preferences on mount
  React.useEffect(() => {
    const loadPrefs = async () => {
      try {
        const storedPrefs = await AsyncStorage.getItem('notificationPreferences');
        if (storedPrefs) {
          setPreferences(JSON.parse(storedPrefs));
        }
      } catch (e) {
        console.error('Failed to load preferences', e);
      }
    };
    loadPrefs();
  }, []);

  const toggleSwitch = async (key) => {
    const newPrefs = {
      ...preferences,
      [key]: !preferences[key]
    };
    setPreferences(newPrefs);
    try {
      await AsyncStorage.setItem('notificationPreferences', JSON.stringify(newPrefs));
    } catch (e) {
      console.error('Failed to save preferences', e);
    }
  };

  const PreferenceRow = ({ icon, title, description, value, onToggle }) => (
    <View style={[styles.row, { borderBottomColor: 'rgba(255,255,255,0.05)' }]}>
      <View style={[styles.iconContainer, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: 'bold' }}>{title}</Text>
        <Text style={{ color: colors.textSecondary, fontSize: fonts.xs, marginTop: 4 }}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#767577', true: colors.primary }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <HeaderBar 
        title="Notification Settings" 
        onBack={() => navigation.goBack()} 
      />

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}>
        
        <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: fonts.sm }]}>ALERT TYPES</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
          <PreferenceRow 
            icon="alert-decagram" 
            title="Emergency Broadcasts" 
            description="Critical alerts for disasters and major local emergencies"
            value={preferences.emergencyAlerts}
            onToggle={() => toggleSwitch('emergencyAlerts')}
          />
          <PreferenceRow 
            icon="update" 
            title="Incident Updates" 
            description="Status changes for your reported emergencies"
            value={preferences.incidentUpdates}
            onToggle={() => toggleSwitch('incidentUpdates')}
          />
          <PreferenceRow 
            icon="shield-account" 
            title="Safe Journey Alerts" 
            description="Notifications related to your active Safe Journey timers"
            value={preferences.safeJourney}
            onToggle={() => toggleSwitch('safeJourney')}
          />
          <PreferenceRow 
            icon="cog-outline" 
            title="System Messages" 
            description="App updates, maintenance, and announcements"
            value={preferences.systemMessages}
            onToggle={() => toggleSwitch('systemMessages')}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: fonts.sm, marginTop: 32 }]}>DELIVERY METHODS</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
          <PreferenceRow 
            icon="volume-high" 
            title="Sound" 
            description="Play sound for notifications"
            value={preferences.soundEnabled}
            onToggle={() => toggleSwitch('soundEnabled')}
          />
          <PreferenceRow 
            icon="vibrate" 
            title="Vibration" 
            description="Vibrate device for notifications"
            value={preferences.vibrationEnabled}
            onToggle={() => toggleSwitch('vibrationEnabled')}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionTitle: { fontWeight: 'bold', letterSpacing: 1, marginBottom: 12, marginTop: 24 },
  card: { borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  textContainer: { flex: 1, marginRight: 16 },
});

export default NotificationPreferencesScreen;
