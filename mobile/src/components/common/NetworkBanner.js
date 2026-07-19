// ============================================
// Sahulat 911 - Network Banner
// Red banner shown when device is offline
// ============================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

const NetworkBanner = () => {
  const { colors, fonts, spacing } = useTheme();
  const { isOnline } = useApp();

  if (isOnline) return null;

  return (
    <View style={{ backgroundColor: colors.error, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, gap: 8 }}>
      <MaterialCommunityIcons name="wifi-off" size={16} color="#FFFFFF" />
      <Text style={{ color: '#FFFFFF', fontSize: fonts.sm, fontWeight: fonts.semibold }}>No Internet Connection</Text>
    </View>
  );
};

export default NetworkBanner;
