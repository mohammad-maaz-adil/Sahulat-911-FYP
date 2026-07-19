// ============================================
// Sahulat 911 - Loading Overlay
// Full-screen loading with backdrop
// ============================================

import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Modal,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const LoadingOverlay = ({ visible = false, message = 'Please wait...' }) => {
  const { colors, fonts } = useTheme();
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 20, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: colors.border, minWidth: 200 }}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, fontWeight: fonts.medium, marginTop: 24, textAlign: 'center' }}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
};

export default LoadingOverlay;
