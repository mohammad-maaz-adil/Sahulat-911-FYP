// ============================================
// Sahulat 911 - SOS Screen
// Unified sequential animation: countdown → capturing → dispatching
// All phases on ONE full-screen with smooth crossfade transitions
// ============================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  StatusBar,
  TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  Easing,
  interpolate,
  cancelAnimation,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { createSOSIncident } from '../../services/incidentService';
import { getCurrentLocation, DEFAULT_LOCATION } from '../../utils/location';
import { startLiveLocationStream, stopLiveLocationStream } from '../../services/socketService';

const screenWidth = Dimensions.get('screen').width;
const screenHeight = Dimensions.get('screen').height;

const SOS_COUNTDOWN = 3;

// ── Radar ripple ring ────────────────────────────────────────
const RadarRipple = ({ delay = 0, size = 140 }) => {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      scale.value = withRepeat(
        withTiming(3.5, { duration: 2200, easing: Easing.out(Easing.ease) }),
        -1, false
      );
      opacity.value = withRepeat(
        withTiming(0, { duration: 2200, easing: Easing.out(Easing.ease) }),
        -1, false
      );
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: 'rgba(255, 80, 80, 0.6)',
          backgroundColor: 'rgba(255, 50, 50, 0.08)',
        },
        animatedStyle,
      ]}
    />
  );
};

// ── Main SOS Screen ──────────────────────────────────────────
const SOSScreen = ({ navigation }) => {
  const { colors, fonts, spacing } = useTheme();
  const { user } = useAuth();

  const [phase, setPhase] = useState('countdown'); // countdown -> capturing -> dispatching -> options -> stealth
  const [countdown, setCountdown] = useState(SOS_COUNTDOWN);
  const [location, setLocation] = useState(null);
  const [isStealthMode, setIsStealthMode] = useState(false);
  const [activeIncident, setActiveIncident] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const countdownInterval = useRef(null);
  const locationRef = useRef(null);
  const optionsTimerRef = useRef(null);
  const isMounted = useRef(true);

  // ── Hide tab bar on mount ──
  React.useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      navigation.getParent()?.setOptions({ tabBarStyle: undefined });
    };
  }, [navigation]);

  // ── Animation values ──
  const bgPulse = useSharedValue(0);
  const countdownOpacity = useSharedValue(1);
  const capturingOpacity = useSharedValue(0);
  const dispatchingOpacity = useSharedValue(0);
  const optionsOpacity = useSharedValue(0);
  const optionsTimerProgress = useSharedValue(1);
  const iconPulse = useSharedValue(0);
  const countdownScale = useSharedValue(1);

  useEffect(() => {
    bgPulse.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1, true
    );
    iconPulse.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1, true
    );
  }, []);

  // ── Animated styles ──
  const bgGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(bgPulse.value, [0, 1], [0.3, 0.7]),
    transform: [{ scale: interpolate(bgPulse.value, [0, 1], [0.9, 1.1]) }],
  }));

  const capturingIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(iconPulse.value, [0, 1], [0.85, 1.15]) }],
    opacity: interpolate(iconPulse.value, [0, 1], [0.8, 1]),
  }));

  const dispatchIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(iconPulse.value, [0, 1], [0.92, 1.08]) }],
  }));

  const countdownPhaseStyle = useAnimatedStyle(() => ({
    opacity: countdownOpacity.value,
  }));
  const capturingPhaseStyle = useAnimatedStyle(() => ({
    opacity: capturingOpacity.value,
  }));
  const dispatchingPhaseStyle = useAnimatedStyle(() => ({
    opacity: dispatchingOpacity.value,
  }));
  const optionsPhaseStyle = useAnimatedStyle(() => ({
    opacity: optionsOpacity.value,
  }));
  const timerBarStyle = useAnimatedStyle(() => ({
    width: `${optionsTimerProgress.value * 100}%`,
  }));

  // ── Refs sync ──
  useEffect(() => { locationRef.current = location; }, [location]);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (optionsTimerRef.current) clearTimeout(optionsTimerRef.current);
    };
  }, []);

  // ── Background location capture ──
  useEffect(() => {
    (async () => {
      try {
        const loc = await getCurrentLocation();
        if (isMounted.current) setLocation(loc || DEFAULT_LOCATION);
      } catch {
        if (isMounted.current) setLocation(DEFAULT_LOCATION);
      }
    })();
  }, []);

  // ── Stealth Fake Clock ──
  const [stealthTime, setStealthTime] = useState(new Date());
  useEffect(() => {
    let interval;
    if (isStealthMode) {
      interval = setInterval(() => setStealthTime(new Date()), 60000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStealthMode]);

  const activateStealthMode = () => {
    setIsStealthMode(true);
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch { }
  };

  // ── Phase transitions ──
  const transitionToCapturing = useCallback(() => {
    if (!isMounted.current) return;
    countdownOpacity.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.ease) });
    setTimeout(() => {
      if (!isMounted.current) return;
      setPhase('capturing');
      capturingOpacity.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) });
      setTimeout(() => {
        if (!isMounted.current) return;
        transitionToDispatching();
      }, 1500);
    }, 400);
  }, []);

  const transitionToDispatching = useCallback(() => {
    if (!isMounted.current) return;
    capturingOpacity.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.ease) });
    setTimeout(() => {
      if (!isMounted.current) return;
      setPhase('dispatching');
      dispatchingOpacity.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) });

      // Wait 1.5 seconds then show options
      setTimeout(() => {
        if (!isMounted.current) return;
        transitionToOptions();
      }, 1500);
    }, 400);
  }, []);

  const transitionToOptions = useCallback(() => {
    if (!isMounted.current) return;
    dispatchingOpacity.value = withTiming(0, { duration: 350, easing: Easing.out(Easing.ease) });

    setTimeout(() => {
      if (!isMounted.current) return;
      setPhase('options');
      optionsOpacity.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) });

      // Start 5-second sliding timer
      optionsTimerProgress.value = withTiming(0, { duration: 5000, easing: Easing.linear });

      optionsTimerRef.current = setTimeout(() => {
        if (isMounted.current) {
          submitSOS('POLICE');
        }
      }, 5000);
    }, 400);
  }, [phase]);

  // ── Submit SOS ──
  const submitSOS = useCallback(async (selectedType = 'EMERGENCY') => {
    if (!isMounted.current || isSubmitting) return;
    setIsSubmitting(true);

    // Immediately stop the timer to give visual feedback
    if (optionsTimerRef.current) clearTimeout(optionsTimerRef.current);
    cancelAnimation(optionsTimerProgress);

    try {
      const loc = locationRef.current || DEFAULT_LOCATION;

      // Construct rich user details description
      const ec = user?.emergencyContacts?.length
        ? user.emergencyContacts.map(c => `${c.name} (${c.relation}: ${c.phoneNumber || c.phone})`).join(', ')
        : 'None';

      const userDetails = `
Name: ${user?.fullName || 'N/A'}
CNIC: ${user?.cnic || 'N/A'}
ID: ${user?.id || user?.badgeId || 'N/A'}
Email: ${user?.email || 'N/A'}
Phone: ${user?.phoneNumber || user?.phone || 'N/A'}
Emergency Contacts: ${ec}
      `.trim();

      const finalDescription = `🚨 SOS EMERGENCY — Immediate assistance required. Sent via Sahulat 911 SOS button.\n\n${userDetails}`;

      const result = await createSOSIncident({
        type: selectedType,
        reporterName: user?.fullName || 'Unknown',
        reporterPhone: user?.phoneNumber || 'N/A',
        location: loc.address || 'Unknown',
        coordinates: loc.coordinates || DEFAULT_LOCATION.coordinates,
        description: finalDescription,
      });
      if (!isMounted.current) return;

      const incidentData = result.data;
      
      if (result.status === 'queued') {
        Alert.alert(
          'Connection Lost',
          'Your SOS has been saved securely offline. It will be automatically dispatched to emergency services the moment your internet connection is restored.',
          [{ text: 'Understood' }]
        );
      } else {
        startLiveLocationStream(incidentData.id || incidentData._id);
      }

      if (!isStealthMode) {
        try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch { }
        if (isMounted.current) navigation.replace('Submitted', { incident: incidentData });
      } else {
        setActiveIncident(incidentData);
        setPhase('stealth');
        setIsSubmitting(false);
      }
    } catch (err) {
      if (!isMounted.current) return;
      setIsSubmitting(false);
      Alert.alert('SOS Failed', 'Could not send emergency. Please try again.', [
        { text: 'Retry', onPress: () => { setPhase('countdown'); setCountdown(SOS_COUNTDOWN); countdownOpacity.value = 1; } },
        { text: 'Cancel', onPress: () => navigation.goBack() },
      ]);
    }
  }, [user, navigation, isStealthMode, isSubmitting, optionsTimerProgress]);

  // ── Countdown timer ──
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (!isStealthMode) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch { }
    }

    if (countdownInterval.current) {
      clearInterval(countdownInterval.current);
      countdownInterval.current = null;
    }

    setCountdown(SOS_COUNTDOWN);
    let currentCount = SOS_COUNTDOWN;

    countdownInterval.current = setInterval(() => {
      currentCount -= 1;
      if (!isMounted.current) { clearInterval(countdownInterval.current); return; }

      if (currentCount <= 0) {
        clearInterval(countdownInterval.current);
        countdownInterval.current = null;
        transitionToCapturing();
      } else {
        setCountdown(currentCount);
        // Animate the number with a pop
        countdownScale.value = 1.3;
        countdownScale.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.ease) });
        if (!isStealthMode) {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            setTimeout(() => {
              if (isMounted.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }, currentCount === 1 ? 200 : 500);
          } catch { }
        }
      }
    }, 1000);

    return () => {
      if (countdownInterval.current) { clearInterval(countdownInterval.current); countdownInterval.current = null; }
    };
  }, [phase, transitionToCapturing]);

  const countdownNumberStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countdownScale.value }],
  }));

  const handleCancel = () => {
    if (countdownInterval.current) { clearInterval(countdownInterval.current); countdownInterval.current = null; }
    navigation.goBack();
  };

  // ══════════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════════
  return (
    <View style={styles.fullScreen}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* Pitch black base — covers full physical screen including behind nav buttons */}
      <View style={[styles.bgFull, { backgroundColor: '#050000' }]} />

      {/* Animated red glow orb */}
      {!isStealthMode && (
        <Animated.View style={[styles.glowOrb, bgGlowStyle]}>
          <LinearGradient
            colors={['#E53935', '#B71C1C', 'transparent']}
            style={styles.glowGradient}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
          />
        </Animated.View>
      )}

      {/* Vignette — covers full physical screen */}
      <LinearGradient
        colors={['rgba(0,0,0,0.7)', 'transparent', 'transparent', 'rgba(0,0,0,0.85)']}
        locations={[0, 0.3, 0.7, 1]}
        style={styles.bgFull}
        pointerEvents="none"
      />

      {/* ════════════════════════════════════════ */}
      {/*  PHASE 1: COUNTDOWN                     */}
      {/* ════════════════════════════════════════ */}
      {phase === 'countdown' && !isStealthMode && (
        <Animated.View style={[styles.phaseContainer, countdownPhaseStyle]}>
          {/* Top label */}
          <View style={styles.topLabel}>
            <Text style={styles.emergencyIcon}>🚨</Text>
            <Text style={styles.topLabelText}>SENDING SOS IN</Text>
          </View>

          {/* Radar + countdown number */}
          <View style={styles.radarArea}>
            <RadarRipple delay={0} size={160} />
            <RadarRipple delay={700} size={160} />
            <RadarRipple delay={1400} size={160} />

            <View style={styles.countdownRing}>
              <Animated.Text style={[styles.countdownNumber, countdownNumberStyle]}>
                {countdown}
              </Animated.Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.locationPill}>
            <MaterialCommunityIcons name="map-marker" size={16} color="#FF5252" />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {location?.address || 'Acquiring location...'}
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.actionsArea}>
            <TouchableOpacity style={styles.stealthBtn} onPress={activateStealthMode} activeOpacity={0.7}>
              <MaterialCommunityIcons name="eye-off" size={18} color="#FFF" />
              <Text style={styles.stealthBtnText}>STEALTH MODE</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.7}>
              <MaterialCommunityIcons name="close" size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.cancelBtnText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* ════════════════════════════════════════ */}
      {/*  PHASE 2: CAPTURING LOCATION            */}
      {/* ════════════════════════════════════════ */}
      {phase === 'capturing' && !isStealthMode && (
        <Animated.View style={[styles.phaseContainer, capturingPhaseStyle]}>
          <Animated.View style={[styles.capturingCircle, capturingIconStyle]}>
            <View style={styles.capturingInner}>
              <MaterialCommunityIcons name="crosshairs-gps" size={52} color="#FFFFFF" />
            </View>
          </Animated.View>

          <Text style={styles.phaseMainText}>Capturing Location</Text>
          <Text style={styles.phaseSubText}>Securing satellite lock...</Text>

          {/* Subtle scanning line animation */}
          <View style={styles.scanLineContainer}>
            <View style={styles.scanLine} />
          </View>
        </Animated.View>
      )}

      {/* ════════════════════════════════════════ */}
      {/*  PHASE 3: DISPATCHING UNITS             */}
      {/* ════════════════════════════════════════ */}
      {phase === 'dispatching' && !isStealthMode && (
        <Animated.View style={[styles.phaseContainer, dispatchingPhaseStyle]}>
          <Animated.View style={dispatchIconStyle}>
            <LinearGradient
              colors={['#FF5252', '#D32F2F', '#B71C1C']}
              style={styles.dispatchCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons name="send" size={44} color="#FFFFFF" style={{ marginLeft: 4 }} />
            </LinearGradient>
          </Animated.View>

          <Text style={styles.phaseMainText}>Dispatching Units</Text>
          <Text style={styles.phaseSubText}>Connecting to emergency network</Text>

          {/* Three animated dots */}
          <View style={styles.dotsRow}>
            <View style={[styles.dot, { opacity: 1 }]} />
            <View style={[styles.dot, { opacity: 0.6 }]} />
            <View style={[styles.dot, { opacity: 0.3 }]} />
          </View>
        </Animated.View>
      )}

      {/* ════════════════════════════════════════ */}
      {/*  PHASE 4: EMERGENCY TYPE OPTIONS        */}
      {/* ════════════════════════════════════════ */}
      {phase === 'options' && !isStealthMode && (
        <Animated.View style={[styles.phaseContainer, optionsPhaseStyle]}>
          <Text style={styles.phaseMainText}>Emergency Type</Text>
          <Text style={styles.phaseSubText}>Select a category for faster response</Text>

          {/* Sliding Timer */}
          <View style={styles.timerTrack}>
            <Animated.View style={[styles.timerFill, timerBarStyle]} />
          </View>

          <View style={[styles.optionsGrid, isSubmitting && { opacity: 0.5 }]}>
            {[
              { id: 'MEDICAL', icon: 'medical-bag', label: 'Medical', color: '#10B981' },
              { id: 'POLICE', icon: 'police-badge', label: 'Police', color: '#3B82F6' },
              { id: 'FIRE', icon: 'fire', label: 'Fire', color: '#F97316' },
              { id: 'RESCUE', icon: 'lifebuoy', label: 'Rescue', color: '#F43F5E' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.optionBtn, { borderColor: opt.color }]}
                activeOpacity={0.7}
                disabled={isSubmitting}
                onPress={() => submitSOS(opt.id)}
              >
                <View style={[styles.optionIconWrapper, { backgroundColor: `${opt.color}20` }]}>
                  <MaterialCommunityIcons name={opt.icon} size={32} color={opt.color} />
                </View>
                <Text style={styles.optionLabel}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}

      {/* ── STEALTH MODE REDESIGN (AOD FAKE) ── */}
      {isStealthMode && (
        <TouchableWithoutFeedback
          delayLongPress={2000}
          onLongPress={() => {
            try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch { }
            setIsStealthMode(false);
            if (phase === 'stealth' && activeIncident) {
              stopLiveLocationStream();
              navigation.replace('SOSDetails', { incident: activeIncident });
            }
          }}
        >
          <View style={{
            position: 'absolute', top: 0, left: 0, width: screenWidth, height: screenHeight,
            backgroundColor: 'black', zIndex: 9999, elevation: 9999,
            alignItems: 'center', paddingTop: screenHeight * 0.15
          }}>
            <StatusBar hidden />
            {/* Fake AOD Clock */}
            <Text style={{ color: '#1a1a1a', fontSize: 60, fontWeight: '300' }}>
               {stealthTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Text style={{ color: '#111111', fontSize: 14, marginTop: 8 }}>
               {stealthTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </TouchableWithoutFeedback>
      )}
    </View>
  );
};

// ══════════════════════════════════════════════
//  STYLES
// ══════════════════════════════════════════════
const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: '#000',
  },

  // Covers the full physical screen (including behind soft nav buttons)
  bgFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight,
  },

  // ── Background glow ──
  glowOrb: {
    position: 'absolute',
    top: -screenHeight * 0.15,
    left: -screenWidth * 0.25,
    width: screenWidth * 1.5,
    height: screenHeight * 0.7,
  },
  glowGradient: {
    flex: 1,
    borderBottomLeftRadius: screenWidth,
    borderBottomRightRadius: screenWidth,
  },

  // ── Phase container (true center of visible screen) ──
  phaseContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },

  // ── Countdown phase ──
  topLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 48,
  },
  emergencyIcon: {
    fontSize: 22,
  },
  topLabelText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 4,
  },
  radarArea: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  countdownRing: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(15, 0, 0, 0.7)',
    borderWidth: 2.5,
    borderColor: 'rgba(255, 60, 60, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
  countdownNumber: {
    color: '#FFFFFF',
    fontSize: 72,
    fontWeight: '900',
    textShadowColor: 'rgba(255, 50, 50, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 18,
    gap: 8,
    marginBottom: 40,
    maxWidth: '90%',
  },
  locationPillText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: '500',
    flexShrink: 1,
  },
  actionsArea: {
    alignItems: 'center',
    gap: 14,
  },
  stealthBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    gap: 8,
  },
  stealthBtnText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 50, 50, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 50, 50, 0.4)',
    gap: 8,
  },
  cancelBtnText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 2,
  },

  // ── Capturing phase ──
  capturingCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255, 50, 50, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 80, 80, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: '#FF3C3C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 15,
  },
  capturingInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 50, 50, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 80, 80, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanLineContainer: {
    width: 120,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 1,
    marginTop: 32,
    overflow: 'hidden',
  },
  scanLine: {
    width: '40%',
    height: '100%',
    backgroundColor: 'rgba(255, 80, 80, 0.6)',
    borderRadius: 1,
  },

  // ── Dispatching phase ──
  dispatchCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    shadowColor: '#FF4B4B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 20,
  },

  // ── Shared text styles ──
  phaseMainText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  phaseSubText: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 28,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF5252',
  },

  // ── Options phase ──
  timerTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    marginVertical: 28,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    backgroundColor: '#FF5252',
    borderRadius: 3,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    gap: 16,
  },
  optionBtn: {
    width: '47%',
    backgroundColor: 'rgba(20, 20, 25, 0.8)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  optionLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // ── Stealth mode ──
  stealthContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 60,
  },
  stealthActiveText: {
    color: 'rgba(255,255,255,0.1)',
    fontSize: 12,
  },
  stealthExitBtn: {
    marginTop: 20,
    padding: 10,
    borderColor: 'rgba(255,0,0,0.3)',
    borderWidth: 1,
    borderRadius: 8,
  },
  stealthExitText: {
    color: 'rgba(255,0,0,0.5)',
    fontSize: 10,
  },
});

export default SOSScreen;
