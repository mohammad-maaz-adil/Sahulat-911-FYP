// ============================================
// Sahulat 911 - Safe Journey Active Mode
// Countdown timer and panic triggers
// ============================================

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { triggerSafetyAlert, verifySafetyPIN } from '../../services/safetyService';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const SafeJourneyActiveScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { colors, gradients, isDark } = useTheme();
  const { user } = useAuth();
  const { duration } = route.params; // in minutes

  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [isAlertTriggered, setIsAlertTriggered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0 && !isAlertTriggered) {
      handleTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isAlertTriggered]);

  // Pulse animation for critical time
  useEffect(() => {
    if (timeLeft < 300) { // under 5 minutes
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [timeLeft]);

  const handleTimeExpired = async () => {
    setIsAlertTriggered(true);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
    setIsLoading(true);
    await triggerSafetyAlert(user, 'Safe Journey Timer Expired');
    setIsLoading(false);
    
    Alert.alert(
      'Emergency Alert Sent',
      'Your trusted contacts and emergency services have been notified of your location.',
      [{ text: 'OK' }]
    );
  };

  const handlePanic = async () => {
    Alert.alert(
      'Trigger Panic Alert?',
      'This will immediately notify emergency services and your trusted contacts.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Trigger SOS', 
          style: 'destructive',
          onPress: async () => {
            setIsAlertTriggered(true);
            try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
            setIsLoading(true);
            await triggerSafetyAlert(user, 'Manual Panic Button Pressed');
            setIsLoading(false);
            Alert.alert('SOS Sent', 'Help is on the way.');
          }
        }
      ]
    );
  };

  const handleImSafe = async () => {
    // 1. Try Biometrics First
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify identity to end Safe Journey',
        fallbackLabel: 'Use PIN',
      });

      if (result.success) {
        endJourneySuccess();
        return;
      } else if (result.error !== 'user_fallback') {
        // User cancelled or failed
        return;
      }
    }

    // 2. Fallback to PIN
    Alert.prompt(
      'Enter Safety PIN',
      'Enter your 4-digit PIN to end the journey safely.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Verify',
          onPress: async (pin) => {
            const isValid = await verifySafetyPIN(pin);
            if (isValid) {
              endJourneySuccess();
            } else {
              Alert.alert('Error', 'Incorrect PIN.');
            }
          }
        }
      ],
      'secure-text',
      '',
      'number-pad'
    );
  };

  const endJourneySuccess = () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    Alert.alert(
      'Journey Ended',
      'Safe Journey Mode has been deactivated successfully.',
      [{ text: 'OK', onPress: () => navigation.navigate('HomeMain') }]
    );
  };

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isCritical = timeLeft < 300; // under 5 mins
  const timerColor = isAlertTriggered ? colors.error : (isCritical ? colors.warning : colors.accent);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <LoadingOverlay visible={isLoading} message="Sending Alerts..." />

      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.statusBadge, { backgroundColor: `${timerColor}20`, borderColor: timerColor }]}>
          <View style={[styles.statusDot, { backgroundColor: timerColor }]} />
          <Text style={[styles.statusText, { color: timerColor }]}>
            {isAlertTriggered ? 'ALERT TRIGGERED' : 'ACTIVE'}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Safe Journey Mode</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isAlertTriggered 
            ? 'Emergency alerts have been sent.' 
            : 'We are monitoring your journey.'}
        </Text>

        {/* Timer Circle */}
        <Animated.View style={[
          styles.timerCircleContainer,
          { transform: [{ scale: pulseAnim }] }
        ]}>
          <View style={[styles.timerCircle, { borderColor: timerColor, backgroundColor: isDark ? 'rgba(31, 41, 55, 0.5)' : 'rgba(241, 245, 249, 0.8)' }]}>
            <Text style={[styles.timerText, { color: timerColor }]}>
              {formatTime(timeLeft)}
            </Text>
            <Text style={[styles.timerLabel, { color: colors.textSecondary }]}>Remaining</Text>
          </View>
        </Animated.View>

        {/* Panic Button */}
        <TouchableOpacity
          style={styles.panicButton}
          onPress={handlePanic}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={gradients.sos}
            style={styles.panicGradient}
          >
            <MaterialCommunityIcons name="alert-decagram" size={32} color={colors.white} />
            <Text style={[styles.panicText, { color: colors.white }]}>SOS PANIC</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* I'm Safe Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          onPress={handleImSafe}
          activeOpacity={0.8}
          style={[styles.safeButton, { backgroundColor: colors.surface, borderColor: colors.success }]}
        >
          <View style={styles.safeButtonInner}>
            <MaterialCommunityIcons name="shield-check" size={24} color={colors.success} />
            <Text style={[styles.safeText, { color: colors.success }]}>I've Arrived Safely</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.round,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: FONTS.xs,
    fontWeight: FONTS.bold,
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.md,
    marginBottom: 40,
    textAlign: 'center',
  },
  timerCircleContainer: {
    marginBottom: 60,
  },
  timerCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  timerText: {
    fontSize: 56,
    fontWeight: FONTS.extrabold,
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: FONTS.md,
    fontWeight: FONTS.medium,
    marginTop: -4,
  },
  panicButton: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.sosGlow,
  },
  panicGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  panicText: {
    fontSize: FONTS.xl,
    fontWeight: FONTS.extrabold,
    letterSpacing: 2,
  },
  bottomContainer: {
    padding: SPACING.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : SPACING.xl,
  },
  safeButton: {
    borderRadius: RADIUS.lg,
    borderWidth: 2,
  },
  safeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: SPACING.sm,
  },
  safeText: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
  },
});

export default SafeJourneyActiveScreen;
