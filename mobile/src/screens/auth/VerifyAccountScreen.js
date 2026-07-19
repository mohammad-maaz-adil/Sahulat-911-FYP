// ============================================
// Sahulat 911 - Verify Account Screen
// Choose Email OTP or SMS OTP after registration
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { sendVerificationOtpWithToken } from '../../services/authService';
import HeaderBar from '../../components/common/HeaderBar';
import GlassCard from '../../components/common/GlassCard';
import AnimatedButton from '../../components/common/AnimatedButton';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const VerifyAccountScreen = ({ navigation, route }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const { token, email, phoneNumber, fullName } = route.params;
  const [isLoading, setIsLoading] = useState(false);

  // Animation values
  const iconScale = useSharedValue(0.8);
  const iconOpacity = useSharedValue(0);

  React.useEffect(() => {
    iconScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    iconOpacity.value = withTiming(1, { duration: 800 });
  }, []);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
    opacity: iconOpacity.value,
  }));

  const handleSelectMethod = async (method) => {
    setIsLoading(true);
    try {
      const res = await sendVerificationOtpWithToken(method, token);
      if (res.status === 'success') {
        // Navigate to OTP entry screen
        navigation.navigate('EnterOTP', {
          token,
          method,
          email,
          phoneNumber,
          fullName,
          debugOtp: res.data?.otp || null, // For testing only
        });
      } else {
        Alert.alert('Error', res.message || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.userMessage || 'Unable to send OTP. Please check your connection.';
      Alert.alert('Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decorators */}
      <View style={[styles.blob, { top: -100, left: -50, backgroundColor: 'rgba(0,212,170,0.08)' }]} />
      <View style={[styles.blob, { bottom: -100, right: -50, backgroundColor: 'rgba(0,153,255,0.06)' }]} />

      <LoadingOverlay visible={isLoading} />

      <HeaderBar
        title="Account Setup"
        onBack={() => navigation.goBack()}
        transparent={true}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.xl, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.duration(600).springify()}>
            <GlassCard intensity={80} style={{ marginBottom: spacing.xxl }}>
              <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
                <Animated.View style={animatedIconStyle}>
                  <View style={[styles.iconContainer, { backgroundColor: 'rgba(0,212,170,0.1)' }]}>
                    <MaterialCommunityIcons name="shield-check" size={50} color={colors.accent} />
                  </View>
                </Animated.View>
                <Text style={{
                  color: colors.text,
                  fontSize: fonts.xxl,
                  fontWeight: fonts.extrabold,
                  textAlign: 'center',
                  marginTop: spacing.md,
                }}>
                  Secure Your Account
                </Text>
                <Text style={{
                  color: colors.textSecondary,
                  fontSize: fonts.md,
                  textAlign: 'center',
                  marginTop: spacing.sm,
                  lineHeight: 24,
                }}>
                  Please verify your identity to activate your Sahulat 911 profile and access emergency services.
                </Text>
              </View>

              {/* Email OTP Option */}
              <AnimatedButton onPress={() => handleSelectMethod('email')}>
                <View style={[styles.methodCard, {
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  borderColor: 'rgba(255,255,255,0.1)',
                }]}>
                  <View style={[styles.methodIcon, { backgroundColor: 'rgba(0,153,255,0.1)' }]}>
                    <MaterialCommunityIcons name="email-outline" size={28} color="#0099FF" />
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>
                      Email OTP
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginTop: 4 }}>
                      {email}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
                </View>
              </AnimatedButton>

              {/* SMS OTP Option */}
              <AnimatedButton onPress={() => handleSelectMethod('phone')} style={{ marginTop: spacing.md }}>
                <View style={[styles.methodCard, {
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  borderColor: 'rgba(255,255,255,0.1)',
                }]}>
                  <View style={[styles.methodIcon, { backgroundColor: 'rgba(52,199,89,0.1)' }]}>
                    <MaterialCommunityIcons name="phone-outline" size={28} color="#34C759" />
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>
                      SMS OTP
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginTop: 4 }}>
                      {phoneNumber}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
                </View>
              </AnimatedButton>
            </GlassCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  methodIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VerifyAccountScreen;
