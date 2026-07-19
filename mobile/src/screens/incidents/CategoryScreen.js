// ============================================
// Sahulat 911 - Category Selection Screen
// Select Emergency Service (Step 2 of 7)
// Matches exact design #5
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

const EMERGENCY_SERVICES = [
  { id: 'ambulance', label: 'Ambulance', description: 'Medical emergencies and injuries', icon: 'ambulance', color: '#FF3B30' },
  { id: 'police', label: 'Police', description: 'Crimes, threats, and security', icon: 'police-badge', color: '#0A84FF' },
  { id: 'fire', label: 'Fire Brigade', description: 'Fires, explosions, and hazards', icon: 'fire-truck', color: '#FF9F0A' },
  { id: 'rescue', label: 'Rescue Service', description: 'Trapped individuals and rescue', icon: 'lifebuoy', color: '#8E8E93' },
];

const CategoryScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();

  const handleSelect = (serviceId) => {
    const service = EMERGENCY_SERVICES.find(s => s.id === serviceId);
    navigation.navigate('Nature', { service });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, marginLeft: -8 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.medium }}>
          Emergency Service
        </Text>
      </View>

      <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.xl }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: fonts.extrabold, marginBottom: spacing.sm, letterSpacing: -0.5 }}>
          Select Emergency Service
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: fonts.md, lineHeight: 22 }}>
          Tap the service that best fits your current situation.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {EMERGENCY_SERVICES.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                marginBottom: spacing.md,
              }
            ]}
            onPress={() => handleSelect(service.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconCircle, { backgroundColor: service.color }]}>
              <MaterialCommunityIcons name={service.icon} size={24} color="#FFF" />
            </View>
            
            <View style={styles.cardContent}>
              <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: 4 }}>
                {service.label}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: fonts.sm }}>
                {service.description}
              </Text>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
});

export default CategoryScreen;
