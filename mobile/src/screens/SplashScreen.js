// ============================================
// Sahulat 911 - Splash Screen
// Dark glass shield icon + SYSTEM ONLINE + footer
// Matches design file #5
// ============================================

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';

// Use 'screen' dimensions so the background covers the full display
// including behind in-display navigation buttons (back/home/recent)
const screenWidth = Dimensions.get('screen').width;
const screenHeight = Dimensions.get('screen').height;
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const SplashScreen = () => {
  const { colors, fonts, spacing, isDark } = useTheme();

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const ringRotate = useRef(new Animated.Value(0)).current;
  const dotPulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Main entry animation
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle ring rotation
    Animated.loop(
      Animated.timing(ringRotate, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Dot pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(dotPulse, {
          toValue: 0.4,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const ringRotation = ringRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Background Image */}
      <Image
        source={require('../../assets/clean_circuit_bg.jpg')}
        style={[styles.backgroundImage, { width: screenWidth, height: screenHeight, opacity: isDark ? 0.6 : 0.15 }]}
        resizeMode="cover"
      />

      {/* Shield in glass circle with ring */}
      <Animated.View
        style={[
          styles.iconArea,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {/* Outer ring */}
        <Animated.View
          style={[
            styles.outerRing,
            {
              borderColor: 'rgba(255, 154, 154, 0.2)',
              transform: [{ rotate: ringRotation }],
            },
          ]}
        >
          {/* Second ring inside */}
          <View style={[styles.innerRing, { borderColor: 'rgba(255, 154, 154, 0.4)' }]} />
        </Animated.View>

        {/* Inner solid-ish circle */}
        <View
          style={[
            styles.innerCircle,
            {
              backgroundColor: colors.surface,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="shield-outline"
            size={48}
            color={colors.textRose}
          />
        </View>
      </Animated.View>

      {/* Title */}
      <Animated.View
        style={[
          styles.titleArea,
          { opacity: textAnim },
        ]}
      >
        <Text style={styles.titleContainer}>
          <Text
            style={[
              styles.titleBase,
              { color: colors.text, fontSize: 44, fontWeight: fonts.bold },
            ]}
          >
            Sahulat{' '}
          </Text>
          <Text
            style={[
              styles.titleHighlight,
              { color: colors.textRose, fontSize: 44, fontWeight: fonts.bold },
            ]}
          >
            911
          </Text>
        </Text>
      </Animated.View>

      {/* Footer */}
      <Animated.View
        style={[
          styles.footer,
          { opacity: textAnim },
        ]}
      >
        <Text
          style={[
            styles.footerText,
            {
              color: colors.textMuted,
              fontSize: fonts.xs,
              fontWeight: fonts.medium,
            },
          ]}
        >
          EMERGENCY RESPONSE PLATFORM
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  iconArea: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  outerRing: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerRing: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 1,
  },
  innerCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleArea: {
    alignItems: 'center',
    marginBottom: 60,
  },
  titleContainer: {
    flexDirection: 'row',
  },
  titleBase: {
    letterSpacing: -0.5,
  },
  titleHighlight: {
    letterSpacing: -0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  footerText: {
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
});

export default SplashScreen;