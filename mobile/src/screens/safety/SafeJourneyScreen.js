// ============================================
// Sahulat 911 - Safe Journey Mode Setup
// Select duration and start journey
// ============================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { hasSafetyPIN, getTrustedContacts } from '../../services/safetyService';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const DURATIONS = [
  { label: '15 Min', minutes: 15, icon: 'clock-outline' },
  { label: '30 Min', minutes: 30, icon: 'clock-time-four-outline' },
  { label: '45 Min', minutes: 45, icon: 'clock-time-nine-outline' },
  { label: '1 Hour', minutes: 60, icon: 'clock-time-twelve-outline' },
];

const SafeJourneyScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [trustedContacts, setTrustedContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  // Reload contacts when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      const contacts = await getTrustedContacts();
      setTrustedContacts(contacts);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStart = async () => {
    if (trustedContacts.length === 0) {
      Alert.alert(
        'Trusted Contacts Required',
        'Please add at least one trusted contact before starting Safe Journey Mode. They will be notified if your timer expires.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Contact', onPress: () => navigation.navigate('TrustedContacts') }
        ]
      );
      return;
    }

    const hasPIN = await hasSafetyPIN();
    if (!hasPIN) {
      Alert.alert(
        'Safety PIN Required',
        'You need to set up a 4-digit Safety PIN to verify you are safe at the end of your journey.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Set PIN', onPress: () => navigation.navigate('SafeJourneyPIN') }
        ]
      );
      return;
    }

    // Navigate to active screen
    navigation.replace('SafeJourneyActive', { duration: selectedDuration });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <LoadingOverlay visible={isLoading} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Safe Journey</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Automatic protection while traveling</Text>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <MaterialCommunityIcons name="shield-account" size={32} color={colors.accent} />
          </View>
          <Text style={[styles.infoTitle, { color: colors.accent }]}>How it works</Text>
          <Text style={[styles.infoText, { color: colors.text }]}>
            1. Set your expected travel time.
          </Text>
          <Text style={[styles.infoText, { color: colors.text }]}>
            2. Enter your PIN when you arrive safely.
          </Text>
          <Text style={[styles.infoText, { color: colors.text }]}>
            3. If the timer expires before you enter your PIN, we will automatically alert your trusted contacts and emergency services with your live GPS location.
          </Text>
        </View>

        {/* Duration Selection */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Expected Travel Time</Text>
        <View style={styles.durationGrid}>
          {DURATIONS.map((dur) => (
            <TouchableOpacity
              key={dur.minutes}
              style={[
                styles.durationCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                selectedDuration === dur.minutes && { borderColor: colors.accent, backgroundColor: 'rgba(0, 212, 170, 0.05)' }
              ]}
              onPress={() => setSelectedDuration(dur.minutes)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons 
                name={dur.icon} 
                size={28} 
                color={selectedDuration === dur.minutes ? colors.accent : colors.textSecondary} 
              />
              <Text style={[
                styles.durationLabel,
                { color: colors.textSecondary },
                selectedDuration === dur.minutes && { color: colors.text }
              ]}>
                {dur.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trusted Contacts Status */}
        <TouchableOpacity 
          style={[styles.contactsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.navigate('TrustedContacts')}
          activeOpacity={0.7}
        >
          <View style={styles.contactsLeft}>
            <MaterialCommunityIcons name="account-group" size={24} color={colors.text} />
            <View>
              <Text style={[styles.contactsTitle, { color: colors.text }]}>Trusted Contacts</Text>
              <Text style={[styles.contactsSubtitle, { color: colors.textSecondary }]}>
                {trustedContacts.length} contact{trustedContacts.length !== 1 ? 's' : ''} added
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Start Button */}
      <View style={[styles.bottomContainer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          onPress={handleStart}
          activeOpacity={0.8}
          style={[styles.startButton, { ...SHADOWS.glow(colors.accent) }]}
        >
          <LinearGradient
            colors={[colors.accent, colors.accentDark || colors.accent]}
            style={styles.startGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialCommunityIcons name="shield-lock" size={24} color={colors.textInverse} />
            <Text style={[styles.startText, { color: colors.textInverse }]}>Start Safe Journey</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: 100,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: FONTS.bold,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FONTS.md,
  },
  infoCard: {
    backgroundColor: 'rgba(0, 212, 170, 0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.2)',
    marginBottom: SPACING.xxl,
  },
  infoIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 212, 170, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  infoTitle: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: FONTS.sm,
    lineHeight: 22,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.md,
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxl,
  },
  durationCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  durationLabel: {
    fontSize: FONTS.md,
    fontWeight: FONTS.semibold,
    marginTop: SPACING.sm,
  },
  contactsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  contactsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  contactsTitle: {
    fontSize: FONTS.md,
    fontWeight: FONTS.semibold,
  },
  contactsSubtitle: {
    fontSize: FONTS.sm,
    marginTop: 2,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : SPACING.xl,
    borderTopWidth: 1,
  },
  startButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  startGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: SPACING.md,
  },
  startText: {
    fontSize: FONTS.xl,
    fontWeight: FONTS.bold,
    letterSpacing: 0.5,
  },
});

export default SafeJourneyScreen;
