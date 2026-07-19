// ============================================
// Sahulat 911 - Glassmorphic Card Component
// Reusable frosted glass card with configurable styling
// ============================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';

const GlassCard = ({
  children,
  style,
  padding = 24,
  borderRadius = 20,
  borderWidth = 1,
  noPadding = false,
  intensity = 60,
}) => {
  const { isDark } = useTheme();

  return (
    <View style={[styles.cardContainer, { borderRadius, borderWidth }, style]}>
      <BlurView
        intensity={intensity}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.blurView,
          { padding: noPadding ? 0 : padding },
        ]}
      >
        {children}
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    overflow: 'hidden',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  blurView: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)', // subtle tint to blur
  },
});

export default React.memo(GlassCard);
