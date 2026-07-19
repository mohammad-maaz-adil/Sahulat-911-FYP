// ============================================
// Sahulat 911 - Account Created Screen
// Success screen after OTP verification
// ============================================

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import AnimatedButton from '../../components/common/AnimatedButton';

const AccountCreatedScreen = ({ navigation, route }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const fullName = route.params?.fullName || 'User';

  // Animations
  const checkScale = useSharedValue(0);
  const checkOpacity = useSharedValue(0);
  const ringScale = useSharedValue(0.5);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    // Ring animation
    ringOpacity.value = withTiming(1, { duration: 400 });
    ringScale.value = withSpring(1, { damping: 8, stiffness: 80 });

    // Checkmark animation (delayed)
    checkOpacity.value = withDelay(300, withTiming(1, { duration: 400 }));
    checkScale.value = withDelay(300, withSequence(
      withSpring(1.3, { damping: 6, stiffness: 120 }),
      withSpring(1, { damping: 12, stiffness: 100 })
    ));
  }, []);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkOpacity.value,
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const handleGoToLogin = () => {
    // Reset the navigation stack to go back to Welcome > Login
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Welcome' },
        { name: 'Login' },
      ],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decorators */}
      <View style={[styles.blob, { top: -80, right: -60, backgroundColor: 'rgba(52,199,89,0.08)' }]} />
      <View style={[styles.blob, { bottom: -100, left: -50, backgroundColor: 'rgba(0,212,170,0.06)' }]} />

      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconSection}>
          <Animated.View style={[styles.ringOuter, ringAnimatedStyle]}>
            <Animated.View style={[styles.ringInner, checkAnimatedStyle]}>
              <View style={styles.checkCircle}>
                <MaterialCommunityIcons name="check-bold" size={48} color="#FFFFFF" />
              </View>
            </Animated.View>
          </Animated.View>
        </View>

        {/* Success Text */}
        <Animated.View entering={FadeInUp.duration(600).delay(500)} style={styles.textSection}>
          <Text style={[styles.title, { color: colors.text }]}>
            Account Created{'\n'}Successfully!
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Welcome to Sahulat 911, {fullName.split(' ')[0]}! Your account has been verified and is ready to use.
          </Text>
        </Animated.View>

        {/* Features */}
        <Animated.View entering={FadeInDown.duration(600).delay(700)} style={styles.featuresSection}>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(0,153,255,0.1)' }]}>
              <MaterialCommunityIcons name="shield-check" size={20} color="#0099FF" />
            </View>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              Identity verified & secured
            </Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(52,199,89,0.1)' }]}>
              <MaterialCommunityIcons name="phone-alert" size={20} color="#34C759" />
            </View>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              Emergency services ready
            </Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(255,159,10,0.1)' }]}>
              <MaterialCommunityIcons name="bell-ring" size={20} color="#FF9F0A" />
            </View>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              Real-time alerts enabled
            </Text>
          </View>
        </Animated.View>

        {/* Login Button */}
        <Animated.View entering={FadeInDown.duration(600).delay(900)} style={styles.buttonSection}>
          <AnimatedButton
            onPress={handleGoToLogin}
            style={{ borderRadius: radius.lg, overflow: 'hidden' }}
          >
            <LinearGradient
              colors={['#34C759', '#248A3D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.loginGradient}
            >
              <MaterialCommunityIcons name="login" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.loginText}>Go to Login</Text>
            </LinearGradient>
          </AnimatedButton>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  blob: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.5,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconSection: {
    marginBottom: 32,
  },
  ringOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(52,199,89,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(52,199,89,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#34C759',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  featuresSection: {
    width: '100%',
    marginBottom: 40,
    gap: 14,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonSection: {
    width: '100%',
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default AccountCreatedScreen;
