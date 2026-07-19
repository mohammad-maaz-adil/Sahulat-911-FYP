// ============================================
// Sahulat 911 - Reset Password Screen
// Enter new password
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/inputs/FormInput';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const ResetPasswordScreen = ({ navigation, route }) => {
  const { adminId, code } = route.params;
  const { colors, gradients } = useTheme();
  const { resetUserPassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!newPassword) newErrors.newPassword = 'New password is required';
    else if (newPassword.length < 8) newErrors.newPassword = 'Min 8 characters required';
    else if (!/(?=.*[!@#$%^&*])/.test(newPassword)) {
      newErrors.newPassword = 'Must contain a special character (!@#$%^&*)';
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords don\'t match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReset = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      const response = await resetUserPassword(adminId, code, newPassword, confirmPassword);
      if (response.status === 'success') {
        navigation.navigate('ResetSuccess');
      } else {
        Alert.alert('Error', response.message || 'Unable to reset password.');
      }
    } catch (err) {
      Alert.alert(
        'Error',
        err.userMessage || 'Unable to connect. Please check your connection.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={gradients.hero} style={styles.container}>
      <LoadingOverlay visible={isLoading} message="Resetting Password..." />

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
              <MaterialCommunityIcons name="form-textbox-password" size={32} color={colors.accent} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Create New Password</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your new password must be different from previous used passwords.</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <FormInput
              label="New Password"
              icon="lock"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (errors.newPassword) setErrors({ ...errors, newPassword: null });
              }}
              placeholder="Min 8 chars, 1 special char"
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

            {/* Reset Button */}
            <TouchableOpacity
              onPress={handleReset}
              activeOpacity={0.8}
              style={styles.resetButton}
            >
              <LinearGradient
                colors={[colors.accent, colors.accentDark || colors.accent]}
                style={styles.resetGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.resetText, { color: colors.textInverse }]}>Reset Password</Text>
                <MaterialCommunityIcons name="check" size={22} color={colors.textInverse} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.md,
    fontWeight: FONTS.regular,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SPACING.lg,
  },
  form: {
    marginBottom: SPACING.xxl,
  },
  resetButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginTop: SPACING.lg,
    ...SHADOWS.md,
  },
  resetGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: SPACING.sm,
  },
  resetText: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    letterSpacing: 0.5,
  },
});

export default ResetPasswordScreen;
