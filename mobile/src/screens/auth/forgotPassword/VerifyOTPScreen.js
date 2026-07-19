// ============================================
// Sahulat 911 - Verify OTP Screen
// Verify OTP sent to user
// ============================================

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import FormInput from '../../../components/inputs/FormInput';
import { verifyOtp, initiatePasswordReset } from '../../../services/authService';
import LoadingOverlay from '../../../components/common/LoadingOverlay';

const VerifyOTPScreen = ({ route, navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const { adminId, debugOtp } = route.params;
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resendTimer, setResendTimer] = useState(120);

  useEffect(() => {
    // Resend Timer
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (!code.trim() || code.length < 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await verifyOtp(adminId, code.trim());
      if (response.status === 'success') {
        navigation.navigate('ResetPassword', { adminId, code: code.trim() });
      } else {
        setError(response.message || 'Invalid OTP.');
      }
    } catch (err) {
      setError(err.userMessage || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    try {
      const response = await initiatePasswordReset(adminId);
      if (response.status === 'success') {
        Alert.alert('OTP Resent', 'A new 6-digit code has been sent to your email address.');
        setResendTimer(120);
      } else {
        Alert.alert('Error', response.message || 'Failed to resend OTP.');
      }
    } catch (err) {
      Alert.alert('Error', err.userMessage || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.xxl, paddingTop: 60 }]}>
      <LoadingOverlay visible={isLoading} message="Verifying OTP..." />

      <TouchableOpacity
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceGlassLight, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl, borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
        onPress={() => navigation.goBack()}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Verify OTP</Text>
      <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.xxxl }}>Enter the 6-digit code sent to your registered email.</Text>

      <FormInput
        label="OTP Code"
        icon="lock"
        value={code}
        onChangeText={(text) => {
          setCode(text);
          if (error) setError(null);
        }}
        placeholder="Enter OTP"
        error={error}
        keyboardType="number-pad"
        maxLength={6}
      />

      <TouchableOpacity
        style={{ backgroundColor: '#FF3B30', paddingVertical: 16, borderRadius: radius.lg, alignItems: 'center', marginTop: spacing.xl, ...shadows.md }}
        onPress={handleVerify}
        activeOpacity={0.8}
      >
        <Text style={{ color: colors.textInverse, fontSize: fonts.lg, fontWeight: fonts.bold }}>Verify</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={handleResend} 
        style={{ marginTop: spacing.xl, alignItems: 'center' }}
        disabled={resendTimer > 0}
      >
        <Text style={{ 
          color: resendTimer > 0 ? colors.textMuted : colors.accent, 
          fontSize: fonts.md, 
          fontWeight: 'bold' 
        }}>
          {resendTimer > 0 
            ? `Resend Code (${Math.floor(resendTimer / 60)}:${(resendTimer % 60).toString().padStart(2, '0')})`
            : 'Resend Code'
          }
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default VerifyOTPScreen;
