// ============================================
// Sahulat 911 - Success Screen
// Password successfully reset
// ============================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

const SuccessScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.xxl }]}>
      <View style={{ marginBottom: spacing.xxl }}>
        <MaterialCommunityIcons name="check-circle" size={100} color={colors.accent} />
      </View>
      <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold, marginBottom: spacing.sm }}>Password Reset</Text>
      <Text style={{ color: colors.textSecondary, fontSize: fonts.md, textAlign: 'center', marginBottom: spacing.xxxl, lineHeight: 24 }}>Your password has been reset successfully. You can now log in with your new password.</Text>

      <TouchableOpacity
        style={{ backgroundColor: colors.accent, paddingVertical: 16, paddingHorizontal: 40, borderRadius: radius.lg, alignItems: 'center', ...shadows.md, width: '100%' }}
        onPress={() => navigation.navigate('Login')}
        activeOpacity={0.8}
      >
        <Text style={{ color: colors.textInverse, fontSize: fonts.lg, fontWeight: fonts.bold }}>Go to Login</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SuccessScreen;
