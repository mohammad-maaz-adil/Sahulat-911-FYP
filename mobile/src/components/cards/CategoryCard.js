// ============================================
// Sahulat 911 - Category Card Component
// Glassmorphic emergency category card
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const CategoryCard = ({ label, icon, color, gradient, onPress, count, compact = false }) => {
  const { colors, fonts, spacing, radius, shadows, isDark } = useTheme();
  if (compact) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={{ flex: 1, borderRadius: radius.lg, overflow: 'hidden', ...shadows.sm, marginHorizontal: spacing.xs }}>
        <LinearGradient
          colors={gradient || [color, color]}
          style={{ padding: spacing.md, alignItems: 'center', justifyContent: 'center', minHeight: 80 }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs }}>
            <MaterialCommunityIcons name={icon} size={24} color="#FFFFFF" />
          </View>
          <Text style={{ color: '#FFFFFF', fontSize: fonts.sm, fontWeight: fonts.semibold, textAlign: 'center' }} numberOfLines={1}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={{ borderRadius: radius.xl, overflow: 'hidden', ...shadows.md, marginBottom: spacing.md }}>
      <LinearGradient
        colors={gradient || [color, color]}
        style={{ padding: spacing.xl, flexDirection: 'row', alignItems: 'center', minHeight: 90, position: 'relative' }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Glass overlay */}
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: radius.xl }]} />

        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center', marginRight: spacing.lg }}>
          <MaterialCommunityIcons name={icon} size={36} color="#FFFFFF" />
        </View>

        <Text style={{ flex: 1, color: '#FFFFFF', fontSize: fonts.xl, fontWeight: fonts.bold, letterSpacing: 0.5 }}>{label}</Text>

        {count !== undefined && (
          <Text style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: fonts.sm, fontWeight: fonts.medium, marginRight: spacing.sm }}>{count} types</Text>
        )}

        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.15)', alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default React.memo(CategoryCard);
