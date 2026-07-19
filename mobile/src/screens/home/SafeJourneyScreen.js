import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import FormInput from '../../components/inputs/FormInput';
import HeaderBar from '../../components/common/HeaderBar';
import { createIncident } from '../../services/incidentService';
import { startJourney, stopJourney, triggerJourneySOS, updateJourneyLocation } from '../../services/journeyService';
import { useAuth } from '../../context/AuthContext';
import * as Location from 'expo-location';
import * as SecureStore from '../../utils/storage';
import * as Haptics from 'expo-haptics';
import { verifySafetyPin } from '../../services/authService';
import FakeCallScreen from '../../components/safety/FakeCallScreen';
import SirenModule from '../../components/safety/SirenModule';

const DURATION_OPTIONS = [15, 30, 45];

const SafeJourneyScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, isDark } = useTheme();
  const { user } = useAuth();
  
  const [duration, setDuration] = useState(15);
  const [customDuration, setCustomDuration] = useState('');
  const [destination, setDestination] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [pin, setPin] = useState('');
  const [showStopModal, setShowStopModal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [journeyId, setJourneyId] = useState(null);

  // Features State
  const [showFakeCall, setShowFakeCall] = useState(false);
  const [showSiren, setShowSiren] = useState(false);
  
  const locationWatcher = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for the timer ring
  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive]);

  const endTimeRef = useRef(null);

  // Restore journey on mount
  useEffect(() => {
    const checkActiveJourney = async () => {
      try {
        const savedEndTime = await SecureStore.getItemAsync('safeJourney_endTime');
        const savedDestination = await SecureStore.getItemAsync('safeJourney_destination');
        const savedJourneyId = await SecureStore.getItemAsync('safeJourney_id');

        if (savedEndTime && savedJourneyId) {
          const endTime = parseInt(savedEndTime, 10);
          endTimeRef.current = endTime;
          const now = Date.now();
          if (now >= endTime) {
            setJourneyId(savedJourneyId);
            setIsActive(false);
            setTimeRemaining(0);
            triggerEmergencySOS(savedJourneyId, '🚨 SAFE JOURNEY TIMEOUT');
            cleanupJourney();
          } else {
            setJourneyId(savedJourneyId);
            setDestination(savedDestination || '');
            setIsActive(true);
            setTimeRemaining(Math.floor((endTime - now) / 1000));
          }
        }
      } catch (err) {
        console.log('Failed to check active journey', err);
      }
    };
    checkActiveJourney();
  }, []);

  // Timer & Location syncing
  useEffect(() => {
    let interval;
    if (isActive && endTimeRef.current && Date.now() < endTimeRef.current) {
      interval = setInterval(() => {
        if (endTimeRef.current) {
          const remaining = Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000));
          setTimeRemaining(remaining);
        }
      }, 1000);

      if (!locationWatcher.current) {
        startTrackingLocation();
      }
    } else if (isActive && endTimeRef.current && Date.now() >= endTimeRef.current) {
      triggerEmergencySOS(journeyId, '🚨 SAFE JOURNEY TIMEOUT — Timer expired en route.');
      cleanupJourney();
    }
    return () => clearInterval(interval);
  }, [isActive, timeRemaining]);

  const startTrackingLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      locationWatcher.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 50 },
        async (loc) => {
          if (journeyId) {
            try {
              await updateJourneyLocation(journeyId, {
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude
              });
            } catch (err) {
              console.log('Error updating location to backend', err);
            }
          }
        }
      );
    } catch (err) {
      console.log('Location tracking failed', err);
    }
  };

  const cleanupJourney = async () => {
    setIsActive(false);
    setTimeRemaining(0);
    setShowStopModal(false);
    setPin('');
    setJourneyId(null);
    if (locationWatcher.current) {
      locationWatcher.current.remove();
      locationWatcher.current = null;
    }
    await SecureStore.deleteItemAsync('safeJourney_endTime');
    await SecureStore.deleteItemAsync('safeJourney_destination');
    await SecureStore.deleteItemAsync('safeJourney_id');
  };

  const handleStartJourney = async () => {
    if (!destination.trim()) {
      Alert.alert('Required', 'Please enter your destination.');
      return;
    }

    let minutes = duration === 'custom' ? parseInt(customDuration, 10) : duration;
    if (isNaN(minutes) || minutes <= 0) {
      Alert.alert('Invalid Duration', 'Please enter a valid number of minutes.');
      return;
    }

    try {
      let currentLoc = { latitude: 0, longitude: 0 };
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        currentLoc = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      }

      const endMs = Date.now() + minutes * 60 * 1000;
      const expectedEndTime = new Date(endMs).toISOString();
      const res = await startJourney(destination, expectedEndTime, currentLoc);
      
      const newJourneyId = res.data.data._id;
      setJourneyId(newJourneyId);

      await SecureStore.setItemAsync('safeJourney_endTime', endMs.toString());
      await SecureStore.setItemAsync('safeJourney_destination', destination);
      await SecureStore.setItemAsync('safeJourney_id', newJourneyId.toString());

      endTimeRef.current = endMs;
      setTimeRemaining(Math.max(0, Math.floor((endMs - Date.now()) / 1000)));
      setIsActive(true);
    } catch (err) {
      console.error('SafeJourney Start Error:', err);
      Alert.alert('Error', 'Failed to start journey tracking securely.');
    }
  };

  const verifyAndStop = async () => {
    if (pin.length < 4) {
      Alert.alert('Verification Failed', 'Please enter a valid PIN.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verifySafetyPin(pin);
      if (response.status === 'success') {
        if (journeyId) {
          await stopJourney(journeyId);
        }
        await cleanupJourney();
        Alert.alert('Journey Stopped', 'Your Safe Journey has been successfully completed.');
        navigation.goBack();
      } else {
        Alert.alert('Verification Failed', response.message || 'Invalid PIN.');
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.userMessage || 'Failed to verify PIN.';
      Alert.alert('Error', msg);
    } finally {
      setIsVerifying(false);
    }
  };

  const triggerEmergencySOS = async (jId, descOverride) => {
    try {
      if (jId) await triggerJourneySOS(jId);

      // Cleanup local safe journey state so it doesn't continue ticking
      await cleanupJourney();

      // Navigate to standard SOS submitted screen
      navigation.navigate('Submitted', { isJourneyDelay: true, isSOS: true });

    } catch (error) {
      Alert.alert('SOS Error', 'Failed to trigger SOS. Please call emergency services directly!');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (showFakeCall) {
    return <FakeCallScreen onEndCall={() => setShowFakeCall(false)} />;
  }

  if (showSiren) {
    return <SirenModule onStopSiren={() => setShowSiren(false)} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <HeaderBar title="Safe Journey Guardian" onBack={() => navigation.goBack()} />
      
      {showStopModal && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, ...shadows.lg }]}>
            <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Enter Safety PIN</Text>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.xl }}>Verify your identity to stop the timer.</Text>

            <FormInput
              icon="dialpad"
              placeholder="Enter PIN"
              value={pin}
              onChangeText={setPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />

              <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border }]}
                  onPress={() => setShowStopModal(false)}
                >
                  <Text style={{ color: colors.textSecondary, fontWeight: fonts.bold }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.3)', borderWidth: 1, flexDirection: 'row', gap: 6, justifyContent: 'center' }]}
                  onPress={verifyAndStop}
                  disabled={isVerifying}
                  activeOpacity={0.8}
                >
                  {isVerifying ? (
                    <ActivityIndicator color="#FF3B30" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="shield-check-outline" size={18} color="#FF3B30" />
                      <Text style={{ color: '#FF3B30', fontWeight: fonts.bold }}>Stop Journey</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
          </View>
        </View>
      )}

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xxl, flexGrow: 1 }}>
          
          {!isActive ? (
            <View style={{ flex: 1 }}>
              <View style={{ alignItems: 'center', marginBottom: spacing.xxl }}>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: isDark ? 'rgba(255,45,85,0.1)' : 'rgba(255,45,85,0.05)', justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md }}>
                  <MaterialCommunityIcons name="shield-check-outline" size={48} color={colors.accent} />
                </View>
                <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold, textAlign: 'center' }}>Safe Journey</Text>
                <Text style={{ color: colors.textSecondary, fontSize: fonts.md, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 }}>
                  Your journey is monitored by our operators. If you don't arrive safely, help is dispatched automatically.
                </Text>
              </View>

              <FormInput
                label="Where are you heading?"
                icon="map-marker"
                placeholder="e.g. Home, Office, Central Station"
                value={destination}
                onChangeText={setDestination}
              />

              <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold, marginBottom: spacing.sm, marginTop: spacing.lg }}>Estimated Travel Time</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl }}>
                {DURATION_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.durationBtn,
                      { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' },
                      duration === opt && { borderColor: colors.accent, backgroundColor: isDark ? 'rgba(255,45,85,0.1)' : 'rgba(255,45,85,0.05)' }
                    ]}
                    onPress={() => setDuration(opt)}
                  >
                    <Text style={[{ color: colors.textSecondary, fontWeight: fonts.medium }, duration === opt && { color: colors.accent, fontWeight: fonts.bold }]}>
                      {opt} min
                    </Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={[
                    styles.durationBtn,
                    { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' },
                    duration === 'custom' && { borderColor: colors.accent, backgroundColor: isDark ? 'rgba(255,45,85,0.1)' : 'rgba(255,45,85,0.05)' }
                  ]}
                  onPress={() => setDuration('custom')}
                >
                  <Text style={[{ color: colors.textSecondary, fontWeight: fonts.medium }, duration === 'custom' && { color: colors.accent, fontWeight: fonts.bold }]}>Custom</Text>
                </TouchableOpacity>
              </View>

              {duration === 'custom' && (
                <FormInput
                  icon="clock-outline"
                  placeholder="Enter minutes"
                  value={customDuration}
                  onChangeText={setCustomDuration}
                  keyboardType="number-pad"
                  maxLength={3}
                />
              )}

              <View style={{ flex: 1 }} />
              
              <TouchableOpacity style={[styles.startBtn, { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.3)', borderWidth: 1 }]} onPress={handleStartJourney}>
                <Text style={{ color: '#FF3B30', fontSize: fonts.lg, fontWeight: fonts.bold }}>Start Guardian Timer</Text>
                <MaterialCommunityIcons name="arrow-right" size={24} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold }}>Heading to</Text>
              <Text style={{ color: colors.accent, fontSize: fonts.hero, fontWeight: fonts.black, marginBottom: spacing.xxxl, textAlign: 'center' }}>{destination}</Text>

              <Animated.View style={[styles.timerRing, { borderColor: colors.accent, ...shadows.lg, transform: [{ scale: pulseAnim }] }]}>
                <Text style={{ color: colors.text, fontSize: 56, fontWeight: fonts.black, fontVariant: ['tabular-nums'] }}>{formatTime(timeRemaining)}</Text>
              </Animated.View>

              <Text style={{ color: colors.warning, fontSize: fonts.md, textAlign: 'center', marginBottom: 40, paddingHorizontal: spacing.xl }}>
                We are actively tracking your location. An SOS will be triggered if the timer expires.
              </Text>

              <View style={{ flexDirection: 'row', gap: spacing.md, width: '100%', marginBottom: spacing.xl }}>
                <TouchableOpacity style={styles.toolBtn} onPress={() => setShowFakeCall(true)}>
                  <MaterialCommunityIcons name="phone-incoming" size={28} color="#34C759" />
                  <Text style={[styles.toolText, { color: '#34C759' }]}>Fake Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.toolBtn} onPress={() => setShowSiren(true)}>
                  <MaterialCommunityIcons name="bullhorn" size={28} color="#FF3B30" />
                  <Text style={[styles.toolText, { color: '#FF3B30' }]}>Siren</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]} onPress={() => setShowStopModal(true)}>
                <MaterialCommunityIcons name="shield-off" size={24} color={colors.text} />
                <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginLeft: 8 }}>Arrived Safely</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FF3B30', marginTop: spacing.md, ...shadows.md }]} onPress={() => triggerEmergencySOS(journeyId)}>
                <MaterialCommunityIcons name="alert-decagram" size={24} color="#FFF" />
                <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, marginLeft: 8 }}>SEND SOS NOW</Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 100,
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    padding: 24,
    borderRadius: 24,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  durationBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 8,
  },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  toolBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  toolText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    width: '100%',
  }
});

export default SafeJourneyScreen;
