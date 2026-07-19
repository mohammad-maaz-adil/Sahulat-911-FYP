// ============================================
// Sahulat 911 - Enter OTP Screen
// 6-digit OTP input for account verification
// ============================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { verifyAccountOtpWithToken, sendVerificationOtpWithToken } from '../../services/authService';
import HeaderBar from '../../components/common/HeaderBar';
import GlassCard from '../../components/common/GlassCard';
import AnimatedButton from '../../components/common/AnimatedButton';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const OTP_LENGTH = 6;

const EnterOTPScreen = ({ navigation, route }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const { token, method, email, phoneNumber, fullName, debugOtp } = route.params;

  const [isLoading, setIsLoading] = useState(false);
  const [otpArray, setOtpArray] = useState(Array(OTP_LENGTH).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [resendTimer, setResendTimer] = useState(120);
  const inputRefs = useRef([]);

  // Animation values
  const iconScale = useSharedValue(0.8);
  const iconOpacity = useSharedValue(0);

  useEffect(() => {
    iconScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    iconOpacity.value = withTiming(1, { duration: 800 });

    // Auto-focus first input
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 600);

    // Resend Timer
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
    opacity: iconOpacity.value,
  }));

  const destination = method === 'email' ? email : phoneNumber;

  const handleOtpChange = (text, index) => {
    const newOtp = [...otpArray];
    newOtp[index] = text;
    setOtpArray(newOtp);

    // Auto focus next
    if (text && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto submit when all digits entered
    if (text && index === OTP_LENGTH - 1) {
      const finalCode = newOtp.join('');
      if (finalCode.length === OTP_LENGTH) {
        setTimeout(() => handleVerify(finalCode), 100);
      }
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otpArray[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (submittedCode) => {
    const code = typeof submittedCode === 'string' ? submittedCode : otpArray.join('');

    if (code.length < OTP_LENGTH) {
      Alert.alert('Invalid OTP', 'Please enter the complete 6-digit code.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await verifyAccountOtpWithToken(method, code, token);
      if (res.status === 'success') {
        // Success animation
        iconScale.value = withSequence(
          withSpring(1.3),
          withSpring(1)
        );
        await new Promise(resolve => setTimeout(resolve, 500));

        // Navigate to success screen
        navigation.navigate('AccountCreated', { fullName });
      } else {
        Alert.alert('Verification Failed', res.message || 'Invalid OTP. Please try again.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.userMessage || 'Failed to verify OTP. Please check your connection.';
      Alert.alert('Verification Failed', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    try {
      const res = await sendVerificationOtpWithToken(method, token);
      if (res.status === 'success') {
        setOtpArray(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();

        Alert.alert('OTP Resent', `A new OTP has been sent to ${destination}.`);

        // Reset timer
        setResendTimer(120);

        // Bounce animation
        iconScale.value = withSequence(
          withSpring(1.2),
          withSpring(1)
        );
      } else {
        Alert.alert('Error', res.message || 'Failed to resend OTP.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.userMessage || 'Unable to resend OTP.';
      Alert.alert('Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decorators */}
      <View style={[styles.blob, { top: -100, left: -50, backgroundColor: 'rgba(0,153,255,0.06)' }]} />
      <View style={[styles.blob, { bottom: -100, right: -50, backgroundColor: 'rgba(0,212,170,0.08)' }]} />

      <LoadingOverlay visible={isLoading} />

      <HeaderBar
        title="Verify Account"
        onBack={() => navigation.goBack()}
        transparent={true}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.xl, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.duration(600).springify().delay(200)}>
            <GlassCard intensity={80} style={{ marginBottom: spacing.xxl }}>
              <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
                <Animated.View style={animatedIconStyle}>
                  <View style={[styles.iconContainer, { backgroundColor: 'rgba(0,153,255,0.1)' }]}>
                    <MaterialCommunityIcons
                      name={method === 'email' ? 'email-fast' : 'message-processing'}
                      size={50}
                      color="#0099FF"
                    />
                  </View>
                </Animated.View>
                <Text style={{
                  color: colors.text,
                  fontSize: fonts.xl,
                  fontWeight: fonts.extrabold,
                  textAlign: 'center',
                  marginTop: spacing.md,
                }}>
                  Enter Verification Code
                </Text>
                <Text style={{
                  color: colors.textSecondary,
                  fontSize: fonts.md,
                  textAlign: 'center',
                  marginTop: spacing.sm,
                  lineHeight: 22,
                }}>
                  We've sent a 6-digit code to{'\n'}
                  <Text style={{ fontWeight: 'bold', color: colors.text }}>{destination}</Text>
                </Text>
              </View>

              {/* OTP Input */}
              <View style={styles.otpContainer}>
                {otpArray.map((digit, index) => {
                  const isFocused = focusedIndex === index;
                  const hasValue = digit.length > 0;
                  return (
                    <View key={index} style={[
                      styles.otpInputWrapper,
                      isFocused && {
                        borderColor: colors.accent,
                        borderWidth: 2,
                      },
                      hasValue && !isFocused && { borderColor: colors.primary },
                    ]}>
                      <TextInput
                        ref={(el) => (inputRefs.current[index] = el)}
                        style={[styles.otpInput, { color: colors.text, fontSize: fonts.xxl }]}
                        value={digit}
                        onChangeText={(text) => handleOtpChange(text, index)}
                        onKeyPress={(e) => handleOtpKeyPress(e, index)}
                        onFocus={() => setFocusedIndex(index)}
                        onBlur={() => setFocusedIndex(-1)}
                        keyboardType="number-pad"
                        maxLength={1}
                        selectTextOnFocus
                      />
                    </View>
                  );
                })}
              </View>

              {/* Verify Button */}
              <AnimatedButton
                style={{ marginTop: spacing.xl }}
                onPress={handleVerify}
              >
                <LinearGradient
                  colors={isDark ? ['#34C759', '#248A3D'] : ['#00D4AA', '#00997A']}
                  style={styles.gradientBg}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, letterSpacing: 1 }}>
                    VERIFY NOW
                  </Text>
                </LinearGradient>
              </AnimatedButton>

              {/* Actions */}
              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl, gap: spacing.xxl }}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.sm }}>
                  <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, fontWeight: '600' }}>
                    Change Method
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={handleResend} 
                  style={{ padding: spacing.sm }}
                  disabled={resendTimer > 0}
                >
                  <Text style={{ 
                    color: resendTimer > 0 ? colors.textMuted : colors.primary, 
                    fontSize: fonts.sm, 
                    fontWeight: 'bold' 
                  }}>
                    {resendTimer > 0 
                      ? `Resend Code (${Math.floor(resendTimer / 60)}:${(resendTimer % 60).toString().padStart(2, '0')})`
                      : 'Resend Code'
                    }
                  </Text>
                </TouchableOpacity>
              </View>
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
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    marginTop: 20,
  },
  otpInputWrapper: {
    width: 48,
    height: 60,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontWeight: '800',
  },
  gradientBg: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
});

export default EnterOTPScreen;
