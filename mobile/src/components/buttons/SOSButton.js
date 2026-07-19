// ============================================
// Sahulat 911 - Animated SOS Button
// Pulsing red emergency button with haptic feedback
// Matches design: large red circle with "SOS" text
// ============================================

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const SOSButton = ({ onPress, size = 140, disabled = false }) => {
  const { colors, fonts, shadows } = useTheme();
  const pulseAnim1 = useRef(new Animated.Value(1)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;
  const pulseAnim3 = useRef(new Animated.Value(1)).current;
  const opacityAnim1 = useRef(new Animated.Value(0.6)).current;
  const opacityAnim2 = useRef(new Animated.Value(0.4)).current;
  const opacityAnim3 = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const createPulse = (scaleAnim, opacAnim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 2.2,
              duration: 2000,
              easing: Easing.out(Easing.ease),
              useNativeDriver: false,
            }),
            Animated.timing(opacAnim, {
              toValue: 0,
              duration: 2000,
              easing: Easing.out(Easing.ease),
              useNativeDriver: false,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 0,
              useNativeDriver: false,
            }),
            Animated.timing(opacAnim, {
              toValue: 0.7,
              duration: 0,
              useNativeDriver: false,
            }),
          ]),
        ])
      );
    };

    const p1 = createPulse(pulseAnim1, opacityAnim1, 0);
    const p2 = createPulse(pulseAnim2, opacityAnim2, 600);
    const p3 = createPulse(pulseAnim3, opacityAnim3, 1200);

    p1.start();
    p2.start();
    p3.start();

    return () => {
      p1.stop();
      p2.stop();
      p3.stop();
    };
  }, []);

  const sosColor = '#FF3B30'; // Bright red matching design

  const renderPulseRing = (scaleAnim, opacityAnim, ringSize) => (
    <Animated.View
      style={[
        {
          position: 'absolute',
          backgroundColor: sosColor,
          shadowColor: sosColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 10,
          elevation: 8,
        },
        {
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
      ]}
    />
  );

  return (
    <View
      style={[
        { alignItems: 'center', justifyContent: 'center' },
        { width: size * 2.5, height: size * 2.5 },
      ]}
    >
      {/* Pulse rings */}
      {renderPulseRing(pulseAnim1, opacityAnim1, size)}
      {renderPulseRing(pulseAnim2, opacityAnim2, size)}
      {renderPulseRing(pulseAnim3, opacityAnim3, size)}

      {/* Main button */}
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        style={[
          {
            backgroundColor: sosColor,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            shadowColor: sosColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 30,
            elevation: 15,
          },
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          disabled && {
            backgroundColor: colors.surfaceLight,
            shadowOpacity: 0,
          },
        ]}
      >
        {/* Subtle gradient highlight at top */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '45%',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            borderTopLeftRadius: 999,
            borderTopRightRadius: 999,
          }}
        />
        <Text
          style={[
            {
              color: '#FFFFFF',
              fontWeight: fonts.extrabold,
              letterSpacing: 6,
            },
            { fontSize: size * 0.28 },
          ]}
        >
          SOS
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default SOSButton;
