// ============================================
// Sahulat 911 - Reset Password Screen
// Reset password with new password
// ============================================

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import FormInput from '../../../components/inputs/FormInput';
import { resetPassword } from '../../../services/authService';
import LoadingOverlay from '../../../components/common/LoadingOverlay';

const ResetPasswordScreen = ({ route, navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const { adminId, code } = route.params;
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!newPassword) newErrors.newPassword = 'New password is required';
    if (newPassword.length < 8) newErrors.newPassword = 'Password must be at least 8 characters';
    const specialCharRegex = /[!@#$%^&*]/;
    if (!specialCharRegex.test(newPassword)) newErrors.newPassword = 'Password must contain a special character';
    if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReset = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      const response = await resetPassword(adminId, code, newPassword, confirmPassword);
      if (response.status === 'success') {
        navigation.navigate('SuccessScreen');
      } else {
        Alert.alert('Error', response.message || 'Failed to reset password.');
      }
    } catch (err) {
      Alert.alert('Error', err.userMessage || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background, padding: spacing.xxl, paddingTop: 60 }]}>
        <LoadingOverlay visible={isLoading} message="Resetting Password..." />

        <TouchableOpacity
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceGlassLight, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl, borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold, marginBottom: spacing.xs }}>New Password</Text>
        <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.xxxl }}>Create a strong new password for your account.</Text>

        <FormInput
          label="New Password"
          icon="lock"
          value={newPassword}
          onChangeText={(text) => {
            setNewPassword(text);
            if (errors.newPassword) setErrors({ ...errors, newPassword: null });
          }}
          placeholder="Min 8 chars, 1 special character"
          error={errors.newPassword}
          secureTextEntry
        />

        <FormInput
          label="Confirm Password"
          icon="lock-check"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
          }}
          placeholder="Re-enter new password"
          error={errors.confirmPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={{ backgroundColor: colors.accent, paddingVertical: 16, borderRadius: radius.lg, alignItems: 'center', marginTop: spacing.xl, ...shadows.md }}
          onPress={handleReset}
          activeOpacity={0.8}
        >
          <Text style={{ color: colors.textInverse, fontSize: fonts.lg, fontWeight: fonts.bold }}>Reset Password</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
  },
});

export default ResetPasswordScreen;
