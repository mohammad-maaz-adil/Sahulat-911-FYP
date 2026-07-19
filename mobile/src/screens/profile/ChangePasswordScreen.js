// ============================================
// Sahulat 911 - Change Password Screen
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/inputs/FormInput';
import { changePassword } from '../../services/authService';

const ChangePasswordScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!newPassword) newErrors.newPassword = 'New password is required';
    else if (newPassword.length < 8) newErrors.newPassword = 'Minimum 8 characters required';
    else if (newPassword === currentPassword) newErrors.newPassword = 'New password cannot be the same as current password';
    if (newPassword !== confirmPassword) newErrors.confirmPassword = "Passwords don't match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      await changePassword(user.id, currentPassword, newPassword);
      Alert.alert('Success', 'Your password has been changed successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      const msg = err?.response?.data?.message || '';
      if (msg.toLowerCase().includes('incorrect')) {
        setErrors({ currentPassword: 'Current password is incorrect' });
      } else if (msg.toLowerCase().includes('cannot match') || msg.toLowerCase().includes('cannot be the same')) {
        setErrors({ newPassword: 'New password cannot be the same as the old one' });
      } else if (msg.toLowerCase().includes('at least 8')) {
        setErrors({ newPassword: 'New password must be at least 8 characters' });
      } else if (!err?.response) {
        Alert.alert('Network Error', 'Unable to reach the server. Please check your connection.');
      } else {
        Alert.alert('Error', msg || 'Failed to change password. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold }}>
          Change Password
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Lock icon */}
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,45,85,0.12)', marginBottom: spacing.xxl }]}>
          <MaterialCommunityIcons name="shield-lock-outline" size={40} color={colors.accent} />
        </View>

        <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.xxl, lineHeight: 22 }}>
          For your security, enter your current password and then choose a strong new password.
        </Text>

        <FormInput
          label="Current Password"
          value={currentPassword}
          onChangeText={(v) => { setCurrentPassword(v); if (errors.currentPassword) setErrors({ ...errors, currentPassword: null }); }}
          placeholder="Enter current password"
          secureTextEntry
          error={errors.currentPassword}
          variant="underline"
        />

        <FormInput
          label="New Password"
          value={newPassword}
          onChangeText={(v) => { setNewPassword(v); if (errors.newPassword) setErrors({ ...errors, newPassword: null }); }}
          placeholder="Minimum 8 characters"
          secureTextEntry
          error={errors.newPassword}
          variant="underline"
        />

        <FormInput
          label="Confirm New Password"
          value={confirmPassword}
          onChangeText={(v) => { setConfirmPassword(v); if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null }); }}
          placeholder="Re-enter new password"
          secureTextEntry
          error={errors.confirmPassword}
          variant="underline"
        />

        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: colors.primary, borderRadius: radius.lg, marginTop: spacing.xxl },
          ]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="lock-reset" size={20} color="#FFF" />
              <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, marginLeft: 8 }}>
                Update Password
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { padding: 8, marginLeft: -8 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 24,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
});

export default ChangePasswordScreen;
