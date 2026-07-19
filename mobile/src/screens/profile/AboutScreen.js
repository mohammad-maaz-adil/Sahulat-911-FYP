// ============================================
// Sahulat 911 - About Screen
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

const FEATURES = [
  { icon: 'alarm-light-outline', label: 'One-tap SOS dispatch' },
  { icon: 'map-marker-radius-outline', label: 'Live GPS location tracking' },
  { icon: 'shield-account-outline', label: 'Women\'s Safe Journey timer' },
  { icon: 'account-group-outline', label: 'Family Safety Circle' },
  { icon: 'bell-ring-outline', label: 'Real-time status alerts' },
  { icon: 'eye-off-outline', label: 'Stealth SOS mode' },
];

const InfoRow = ({ icon, label, value, colors, fonts, spacing }) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.05)',
    }}
  >
    <MaterialCommunityIcons name={icon} size={20} color={colors.accent} style={{ marginRight: spacing.md }} />
    <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, flex: 1 }}>{label}</Text>
    <Text style={{ color: colors.text, fontSize: fonts.sm, fontWeight: fonts.semibold }}>{value}</Text>
  </View>
);

const AboutScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold }}>
          About
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* App logo card */}
        <View
          style={[
            styles.logoCard,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              marginTop: spacing.lg,
              marginBottom: spacing.xxl,
              borderColor: 'rgba(255,255,255,0.06)',
            },
          ]}
        >
          {/* Logo circle */}
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: 'rgba(255,45,85,0.12)', borderColor: 'rgba(255,45,85,0.25)' },
            ]}
          >
            <View style={styles.logoDot} />
            <MaterialCommunityIcons name="alarm-light" size={32} color={colors.accent} />
          </View>

          <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginTop: spacing.lg, letterSpacing: 0.5 }}>
            Sahulat 911
          </Text>
          <Text style={{ color: colors.accent, fontSize: fonts.md, fontWeight: fonts.semibold, marginTop: 4 }}>
            Emergency Response Platform
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: fonts.sm, marginTop: spacing.sm }}>
            Version 1.0.0 (Build 100)
          </Text>
        </View>

        {/* Mission */}
        <Text
          style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, letterSpacing: 0.5, marginBottom: spacing.sm }}
        >
          OUR MISSION
        </Text>
        <Text
          style={{ color: colors.textSecondary, fontSize: fonts.md, lineHeight: 24, marginBottom: spacing.xxl }}
        >
          Sahulat 911 is Pakistan's citizen-first emergency response platform, designed to connect people in crisis with trained first responders as quickly as possible — because every second counts.
        </Text>

        {/* Features */}
        <Text
          style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, letterSpacing: 0.5, marginBottom: spacing.lg }}
        >
          KEY FEATURES
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.06)', marginBottom: spacing.xxl },
          ]}
        >
          {FEATURES.map((f, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 12,
                paddingHorizontal: spacing.lg,
                borderBottomWidth: i < FEATURES.length - 1 ? 1 : 0,
                borderBottomColor: 'rgba(255,255,255,0.05)',
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,45,85,0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: spacing.md,
                }}
              >
                <MaterialCommunityIcons name={f.icon} size={18} color={colors.accent} />
              </View>
              <Text style={{ color: colors.text, fontSize: fonts.md }}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* App info */}
        <Text
          style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, letterSpacing: 0.5, marginBottom: spacing.sm }}
        >
          APP INFO
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.06)', padding: spacing.lg, marginBottom: spacing.xxl },
          ]}
        >
          <InfoRow icon="tag-outline" label="Version" value="1.0.0" colors={colors} fonts={fonts} spacing={spacing} />
          <InfoRow icon="calendar-outline" label="Released" value="June 2025" colors={colors} fonts={fonts} spacing={spacing} />
          <InfoRow icon="cellphone" label="Platform" value="iOS & Android" colors={colors} fonts={fonts} spacing={spacing} />
          <InfoRow icon="map-marker-outline" label="Country" value="Pakistan 🇵🇰" colors={colors} fonts={fonts} spacing={spacing} />
        </View>

        {/* Contact */}
        <Text
          style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, letterSpacing: 0.5, marginBottom: spacing.sm }}
        >
          CONTACT & SUPPORT
        </Text>
        <View style={{ gap: spacing.sm }}>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.06)' }]}
            onPress={() => Linking.openURL('mailto:support@sahulat911.pk')}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="email-outline" size={20} color={colors.accent} />
            <Text style={{ color: colors.text, fontSize: fonts.md, marginLeft: spacing.sm }}>support@sahulat911.pk</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.06)' }]}
            onPress={() => Linking.openURL('https://sahulat911.pk')}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="web" size={20} color={colors.accent} />
            <Text style={{ color: colors.text, fontSize: fonts.md, marginLeft: spacing.sm }}>www.sahulat911.pk</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        </View>

        <Text style={{ color: colors.textMuted, fontSize: fonts.xs, textAlign: 'center', marginTop: spacing.xxl }}>
          © 2025 Sahulat 911. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { padding: 8, marginLeft: -8 },
  logoCard: {
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoDot: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
  },
  card: { borderWidth: 1, overflow: 'hidden' },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
  },
});

export default AboutScreen;
