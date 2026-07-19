// ============================================
// Sahulat 911 - Welcome Screen
// Dark background + asterisk icon + red CTAs
// Matches design file #3
// ============================================

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';


const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;
  const buttonsSlide = useRef(new Animated.Value(40)).current;

  // Debug: log when WelcomeScreen mounts
  useEffect(() => {
    console.log('[WelcomeScreen] Mounted - animations starting');
  }, []);

  useEffect(() => {
    Animated.parallel([
      // Hero section animations
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
      // Buttons animations (delayed slightly)
      Animated.timing(buttonsAnim, {
        toValue: 1,
        duration: 600,
        delay: 400,
        useNativeDriver: true,
      }),
      Animated.timing(buttonsSlide, {
        toValue: 0,
        duration: 600,
        delay: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero section */}
      <Animated.View
        style={[
          styles.heroSection,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Shield icon in rounded rectangle card */}
        <View
          style={[
            styles.iconCard,
            {
              backgroundColor: colors.surface,
              borderColor: isDark ? 'rgba(255, 154, 154, 0.1)' : 'rgba(255, 154, 154, 0.2)',
            },
          ]}
        >
          <MaterialCommunityIcons
            name="shield-outline"
            size={40}
            color={colors.textRose}
          />
        </View>

        {/* Title: Sahulat 911 */}
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.titleSahulat,
              {
                color: colors.text,
                fontSize: 38,
                fontWeight: fonts.extrabold,
              },
            ]}
          >
            Sahulat{' '}
          </Text>
          <Text
            style={[
              styles.title911,
              {
                color: colors.textRose,
                fontSize: 38,
                fontWeight: fonts.extrabold,
              },
            ]}
          >
            911
          </Text>
        </View>

        {/* Tagline */}
        <Text
          style={[
            styles.tagline,
            {
              color: colors.textSecondary,
              fontSize: fonts.md,
              fontWeight: fonts.regular,
            },
          ]}
        >
          Real-time response. Real-life impact.
        </Text>
      </Animated.View>

      {/* Buttons section — pushed to bottom */}
      <Animated.View
        style={[
          styles.buttonsSection,
          {
            opacity: buttonsAnim,
            transform: [{ translateY: buttonsSlide }],
            paddingHorizontal: spacing.xxl,
          },
        ]}
      >
        {/* Login button — solid red */}
        <TouchableOpacity
          style={[
            styles.loginButton,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.lg,
              overflow: 'hidden',
              ...shadows.md,
            },
          ]}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.8}
        >
          <View style={styles.loginGradient}>
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: fonts.lg,
                fontWeight: fonts.bold,
                letterSpacing: 0.5,
              }}
            >
              Login
            </Text>
            <MaterialCommunityIcons
              name="arrow-right"
              size={22}
              color="#FFFFFF"
              style={{ marginLeft: 8 }}
            />
          </View>
        </TouchableOpacity>

        {/* Register button — outlined */}
        <TouchableOpacity
          style={[
            styles.registerButton,
            {
              borderRadius: radius.lg,
              borderWidth: 1.5,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
            },
          ]}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.7}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: fonts.lg,
              fontWeight: fonts.bold,
              letterSpacing: 0.5,
            }}
          >
            Register
          </Text>
        </TouchableOpacity>

        {/* Terms & Privacy */}
        <Text
          style={[
            styles.termsText,
            {
              color: colors.textMuted,
              fontSize: fonts.xs,
            },
          ]}
        >
          By continuing, you agree to our{' '}
          <Text 
            style={{ textDecorationLine: 'underline', color: colors.text }}
            onPress={() => navigation.navigate('TermsOfService')}
          >
            Terms
          </Text>
          {' '}and{' '}
          <Text 
            style={{ textDecorationLine: 'underline', color: colors.text }}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          >
            Privacy Policy
          </Text>
          .
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  patternLine1: {
    position: 'absolute',
    top: height * 0.35,
    left: -20,
    width: width + 40,
    height: 1.5,
    transform: [{ rotate: '-15deg' }],
  },
  patternLine2: {
    position: 'absolute',
    top: height * 0.45,
    left: -20,
    width: width + 40,
    height: 1,
    transform: [{ rotate: '10deg' }],
  },
  patternLine3: {
    position: 'absolute',
    top: height * 0.55,
    left: -20,
    width: width + 40,
    height: 1.5,
    transform: [{ rotate: '-8deg' }],
  },
  patternCircle1: {
    position: 'absolute',
    top: height * 0.4,
    right: width * 0.15,
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
  },
  patternCircle2: {
    position: 'absolute',
    top: height * 0.5,
    left: width * 0.1,
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
  },
  patternDiag1: {
    position: 'absolute',
    top: height * 0.42,
    left: width * 0.3,
    width: 120,
    height: 1,
    transform: [{ rotate: '45deg' }],
  },
  patternDiag2: {
    position: 'absolute',
    top: height * 0.52,
    left: width * 0.5,
    width: 80,
    height: 1,
    transform: [{ rotate: '-30deg' }],
  },
  heroSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  iconCard: {
    width: 72,
    height: 72,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
  },
  asterisk: {
    fontSize: 32,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  titleSahulat: {
    letterSpacing: 1,
  },
  title911: {
    letterSpacing: 1,
  },
  tagline: {
    letterSpacing: 0.5,
  },
  buttonsSection: {
    paddingBottom: 40,
    gap: 14,
  },
  loginButton: {},
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  registerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  termsText: {
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
});

export default WelcomeScreen;
