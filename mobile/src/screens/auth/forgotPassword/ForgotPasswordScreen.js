// ============================================
// Sahulat 911 - Forgot Password Screen
// Initiate OTP flow
// ============================================

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import FormInput from '../../../components/inputs/FormInput';
import { initiatePasswordReset } from '../../../services/authService';
import LoadingOverlay from '../../../components/common/LoadingOverlay';

const ForgotPasswordScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const [adminId, setAdminId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSendOTP = async () => {
    if (!adminId.trim()) {
      setError('Please enter your ID, Badge ID, or Email.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await initiatePasswordReset(adminId.trim());
      if (response.status === 'success') {
        navigation.navigate('VerifyOTP', { 
          adminId: adminId.trim(), 
          debugOtp: response.data?.otp 
        });
      } else {
        setError(response.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setError(err.userMessage || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.xxl, paddingTop: 60 }]}>
      <LoadingOverlay visible={isLoading} message="Sending OTP..." />

      <TouchableOpacity
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceGlassLight, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl, borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
        onPress={() => navigation.goBack()}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Forgot Password?</Text>
      <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.xxxl }}>Enter your ID or email to receive a secure OTP.</Text>

      <FormInput
        label="ID / Email / Badge"
        icon="account-circle"
        value={adminId}
        onChangeText={(text) => {
          setAdminId(text);
          if (error) setError(null);
        }}
        placeholder="Enter your ID or email"
        error={error}
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={{ backgroundColor: colors.accent, paddingVertical: 16, borderRadius: radius.lg, alignItems: 'center', marginTop: spacing.xl, ...shadows.md }}
        onPress={handleSendOTP}
        activeOpacity={0.8}
      >
        <Text style={{ color: colors.textInverse, fontSize: fonts.lg, fontWeight: fonts.bold }}>Send OTP</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ForgotPasswordScreen;
