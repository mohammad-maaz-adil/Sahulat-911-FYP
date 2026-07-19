// ============================================
// Sahulat 911 - Privacy Policy Screen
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

const SECTIONS = [
  {
    title: '1. Data Collection',
    body:
      'We collect your location, emergency contacts, and personal information solely for the purpose of providing emergency services. If you do not agree to our data collection practices, please uninstall the application immediately.',
  },
  {
    title: '2. Emergency Use Only',
    body:
      'Sahulat 911 is designed solely for genuine emergency situations. Your location is tracked only during active emergencies (e.g., SOS) to dispatch responders to your exact coordinates. Misuse of the SOS feature, submission of false reports, or any prank activity may result in immediate account suspension and may be referred to the relevant law-enforcement authorities.',
  },
  {
    title: '3. Location Data',
    body:
      'The app collects precise location data during active emergency sessions to dispatch first responders to your position. Location data is transmitted securely, retained only for the duration of the incident, and deleted within 30 days of case closure.',
  },
  {
    title: '4. Data Sharing',
    body:
      'We only share your data with authorized emergency responders and your designated emergency contacts. We do not sell your personal information to third parties. Any activity that occurs under your account is your responsibility. Notify us immediately if you suspect unauthorized access.',
  },
  {
    title: '5. Limitation of Liability',
    body:
      'Sahulat 911 connects users with emergency services but cannot guarantee response times, which depend on first-responder availability and network conditions. The platform shall not be liable for indirect or consequential damages arising from delays beyond our control.',
  },
  {
    title: '6. Privacy',
    body:
      'We are committed to protecting your personal information. We employ industry-standard encryption to safeguard your data against unauthorized access or disclosure.',
  },
  {
    title: '7. Modifications',
    body:
      'Welcome to Sahulat 911. This Privacy Policy outlines how we collect, use, and protect your data. We reserve the right to update this policy at any time. Continued use of the application after changes constitutes acceptance of the revised Policy. We will notify users of material changes via in-app notification.',
  },
  {
    title: '8. Governing Law',
    body:
      'This Privacy Policy shall be governed by the laws of the Islamic Republic of Pakistan. Any disputes shall be subject to the exclusive jurisdiction of the competent courts in Islamabad.',
  },
];

const PrivacyPolicyScreen = ({ navigation }) => {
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
          Privacy Policy
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <View
          style={[
            styles.banner,
            {
              backgroundColor: 'rgba(255,45,85,0.08)',
              borderColor: 'rgba(255,45,85,0.2)',
              borderRadius: radius.lg,
              marginBottom: spacing.xxl,
              marginTop: spacing.lg,
            },
          ]}
        >
          <MaterialCommunityIcons name="shield-check-outline" size={28} color={colors.accent} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>
              Sahulat 911 Privacy Policy
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: fonts.xs, marginTop: 2 }}>
              Last updated: June 2025 · Version 1.0
            </Text>
          </View>
        </View>

        {SECTIONS.map((section, i) => (
          <View key={i} style={{ marginBottom: spacing.xl }}>
            <Text
              style={{
                color: colors.text,
                fontSize: fonts.md,
                fontWeight: fonts.bold,
                marginBottom: spacing.sm,
              }}
            >
              {section.title}
            </Text>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: fonts.sm,
                lineHeight: 22,
              }}
            >
              {section.body}
            </Text>
          </View>
        ))}

        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginTop: spacing.md,
            },
          ]}
        >
          <MaterialCommunityIcons name="email-outline" size={20} color={colors.textMuted} />
          <Text style={{ color: colors.textMuted, fontSize: fonts.xs, marginLeft: spacing.sm }}>
            Questions? Contact us at support@sahulat911.pk
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { padding: 8, marginLeft: -8 },
  banner: { flexDirection: 'row', alignItems: 'center', padding: 16, borderWidth: 1 },
  footer: { flexDirection: 'row', alignItems: 'center' },
});

export default PrivacyPolicyScreen;
