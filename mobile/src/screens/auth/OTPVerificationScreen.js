// ============================================
// Sahulat 911 - OTP Verification Screen
// Verify OTP sent to email
// ============================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const OTP_LENGTH = 6;

const OTPVerificationScreen = ({ navigation, route }) => {
  const { adminId } = route.params;
  const { colors, gradients, isDark } = useTheme();
  const { verifyResetOTP, forgotPassword } = useAuth();
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(120);
  const inputs = useRef([]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next
    if (text && index < OTP_LENGTH - 1) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      Alert.alert('Error', 'Please enter the complete OTP.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyResetOTP(adminId, code);
      if (response.status === 'success') {
        navigation.navigate('ResetPassword', { adminId, code });
      } else {
        Alert.alert('Error', response.message || 'Invalid OTP.');
      }
    } catch (err) {
      Alert.alert(
        'Error',
        err.userMessage || 'Unable to verify. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;

    setIsLoading(true);
    try {
      const response = await forgotPassword(adminId);
      if (response.status === 'success') {
        setCountdown(120);
        Alert.alert('Success', 'OTP resent to your email.');
      } else {
        Alert.alert('Error', response.message || 'Unable to resend OTP.');
      }
    } catch (err) {
      Alert.alert('Error', err.userMessage || 'Failed to resend OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <LinearGradient colors={gradients.hero} style={styles.container}>
      <LoadingOverlay visible={isLoading} message="Verifying OTP..." />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="email-check" size={32} color={colors.accent} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Verification Code</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              We have sent a 6-digit OTP to the email associated with <Text style={[styles.boldText, { color: colors.text }]}>{adminId}</Text>
            </Text>
          </View>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                style={[
                  styles.otpInput,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                  digit && { borderColor: colors.accent, backgroundColor: 'rgba(0, 212, 170, 0.05)' }
                ]}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                ref={(ref) => inputs.current[index] = ref}
              />
            ))}
          </View>

          <View style={styles.resendContainer}>
            <Text style={[styles.resendText, { color: colors.textSecondary }]}>Didn't receive the code? </Text>
            <TouchableOpacity onPress={handleResend} disabled={countdown > 0}>
              <Text style={[styles.resendLink, { color: colors.accent }, countdown > 0 && { color: colors.textMuted, fontWeight: FONTS.regular }]}>
                {countdown > 0 ? `Resend in ${formatTime(countdown)}` : 'Resend OTP'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            onPress={handleVerify}
            activeOpacity={0.8}
            style={styles.verifyButton}
          >
            <LinearGradient
              colors={[colors.accent, colors.accentDark || colors.accent]}
              style={styles.verifyGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.verifyText, { color: colors.textInverse }]}>Verify Code</Text>
              <MaterialCommunityIcons name="check-circle" size={22} color={colors.textInverse} />
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xxl,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.section,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0, 212, 170, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.2)',
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.md,
    fontWeight: FONTS.regular,
    textAlign: 'center',
    lineHeight: 22,
  },
  boldText: {
    fontWeight: FONTS.bold,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    fontSize: FONTS.xl,
    fontWeight: FONTS.bold,
    textAlign: 'center',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
  },
  resendText: {
    fontSize: FONTS.md,
  },
  resendLink: {
    fontSize: FONTS.md,
    fontWeight: FONTS.bold,
  },
  verifyButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  verifyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: SPACING.sm,
  },
  verifyText: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    letterSpacing: 0.5,
  },
});

export default OTPVerificationScreen;
