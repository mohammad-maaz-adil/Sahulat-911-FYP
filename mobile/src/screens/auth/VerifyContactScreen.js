// ============================================
// Sahulat 911 - Verify Contact Screen
// Forces OTP verification after registration
// ============================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutUp,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { sendVerificationOtp, verifyAccountOtp } from '../../services/authService';

import HeaderBar from '../../components/common/HeaderBar';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import GlassCard from '../../components/common/GlassCard';
import AnimatedButton from '../../components/common/AnimatedButton';

const OTP_LENGTH = 6;

const VerifyContactScreen = () => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, refreshProfile, logout } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Choose Method, 2: Enter OTP
  const [method, setMethod] = useState(null); // 'email' or 'phone'
  
  const [otpArray, setOtpArray] = useState(Array(OTP_LENGTH).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRefs = useRef([]);

  // Animation values
  const iconScale = useSharedValue(0.8);
  const iconOpacity = useSharedValue(0);

  useEffect(() => {
    iconScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    iconOpacity.value = withTiming(1, { duration: 800 });

    // Automatically trigger verification OTP email dispatch on load
    if (user && !user.isEmailVerified) {
      // Delay slightly to ensure layout and loading states are clean
      setTimeout(() => {
        handleSendOtp('email');
      }, 500);
    }
  }, []);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
    opacity: iconOpacity.value,
  }));

  const handleSendOtp = async (selectedMethod) => {
    setIsLoading(true);
    try {
      setMethod(selectedMethod);
      const res = await sendVerificationOtp(selectedMethod);
      if (res.status === 'success') {
        setStep(2);
        setOtpArray(Array(OTP_LENGTH).fill(''));

        // Trigger a slight bounce on the icon when moving to step 2
        iconScale.value = withSequence(
          withSpring(1.2),
          withSpring(1)
        );
      } else {
        Alert.alert('Error', res.message || 'Failed to send OTP');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Unable to send OTP. Please try again.';
      Alert.alert('Error', errorMsg);
    } finally {
      setIsLoading(false);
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
      const res = await verifyAccountOtp(method, code);
      if (res.status === 'success') {
        // Success animation could go here before refreshProfile triggers unmount
        iconScale.value = withSpring(1.5);
        await new Promise(resolve => setTimeout(resolve, 500));
        await refreshProfile(); 
      } else {
        Alert.alert('Verification Failed', res.message || 'Invalid OTP');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.userMessage || 'Failed to verify OTP. Please check your connection.';
      Alert.alert('Verification Failed', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (text, index) => {
    const newOtp = [...otpArray];
    newOtp[index] = text;
    setOtpArray(newOtp);

    // Auto focus next
    if (text && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto submit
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

  const renderStep1 = () => (
    <Animated.View 
      entering={FadeInDown.duration(600).springify()} 
      exiting={FadeOutUp.duration(400)}
      layout={Layout.springify()}
    >
      <GlassCard intensity={80} style={{ marginBottom: spacing.xxl }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
          <Animated.View style={animatedIconStyle}>
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(0,212,170,0.1)' }]}>
              <MaterialCommunityIcons name="shield-check" size={50} color={colors.accent} />
            </View>
          </Animated.View>
          <Text style={{ color: colors.text, fontSize: fonts.xxl, fontWeight: fonts.extrabold, textAlign: 'center', marginTop: spacing.md }}>
            Secure Your Account
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, textAlign: 'center', marginTop: spacing.sm, lineHeight: 24 }}>
            Please verify your identity to activate your Sahulat 911 profile and access emergency services.
          </Text>
        </View>

        <AnimatedButton onPress={() => handleSendOtp('email')}>
          <View style={[styles.methodCard, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' }]}>
            <View style={[styles.methodIcon, { backgroundColor: 'rgba(0,153,255,0.1)' }]}>
              <MaterialCommunityIcons name="email-outline" size={28} color="#0099FF" />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>Email OTP</Text>
              <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginTop: 4 }}>
                {user?.email}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </View>
        </AnimatedButton>

        <AnimatedButton onPress={() => handleSendOtp('phone')} style={{ marginTop: spacing.md }}>
          <View style={[styles.methodCard, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' }]}>
            <View style={[styles.methodIcon, { backgroundColor: 'rgba(52,199,89,0.1)' }]}>
              <MaterialCommunityIcons name="phone-outline" size={28} color="#34C759" />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>SMS OTP</Text>
              <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginTop: 4 }}>
                {user?.phoneNumber}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </View>
        </AnimatedButton>

        <TouchableOpacity onPress={logout} style={{ marginTop: spacing.xxl, alignItems: 'center', padding: spacing.md }}>
          <Text style={{ color: colors.danger, fontSize: fonts.md, fontWeight: fonts.bold, letterSpacing: 1 }}>LOG OUT</Text>
        </TouchableOpacity>
      </GlassCard>
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View 
      entering={FadeInDown.duration(600).springify().delay(200)} 
      exiting={FadeOutUp.duration(400)}
      layout={Layout.springify()}
    >
      <GlassCard intensity={80} style={{ marginBottom: spacing.xxl }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
          <Animated.View style={animatedIconStyle}>
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(0,153,255,0.1)' }]}>
              <MaterialCommunityIcons name={method === 'email' ? 'email-fast' : 'message-processing'} size={50} color="#0099FF" />
            </View>
          </Animated.View>
          <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.extrabold, textAlign: 'center', marginTop: spacing.md }}>
            Enter Verification Code
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 }}>
            We've sent a 6-digit code to{'\n'}
            <Text style={{ fontWeight: 'bold', color: colors.text }}>{method === 'email' ? user?.email : user?.phoneNumber}</Text>
          </Text>
        </View>

        <View style={styles.otpContainer}>
          {otpArray.map((digit, index) => {
            const isFocused = focusedIndex === index;
            const hasValue = digit.length > 0;
            return (
              <View key={index} style={[
                styles.otpInputWrapper,
                isFocused && { borderColor: colors.accent, shadowColor: colors.accent, shadowOpacity: 0.5, shadowRadius: 8, elevation: 10, transform: [{scale: 1.05}] },
                hasValue && !isFocused && { borderColor: colors.primary }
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
            <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, letterSpacing: 1 }}>VERIFY NOW</Text>
          </LinearGradient>
        </AnimatedButton>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl, gap: spacing.xxl }}>
          <TouchableOpacity onPress={() => setStep(1)} style={{ padding: spacing.sm }}>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, fontWeight: '600' }}>Change Method</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleSendOtp(method)} style={{ padding: spacing.sm }}>
            <Text style={{ color: colors.primary, fontSize: fonts.sm, fontWeight: 'bold' }}>Resend Code</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decorators */}
      <View style={[styles.blob, { top: -100, left: -50, backgroundColor: 'rgba(0,212,170,0.15)' }]} />
      <View style={[styles.blob, { bottom: -100, right: -50, backgroundColor: 'rgba(0,153,255,0.1)' }]} />

      <LoadingOverlay visible={isLoading} />
      
      <HeaderBar 
        title="Account Setup" 
        showBack={false}
        transparent={true}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.xl, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
          {step === 1 ? renderStep1() : renderStep2()}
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
    filter: 'blur(50px)', // requires expo 50+ or web, on native we use absolute positioning with low opacity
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

export default VerifyContactScreen;
