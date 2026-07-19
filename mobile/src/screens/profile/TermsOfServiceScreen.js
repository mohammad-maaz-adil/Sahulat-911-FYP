// ============================================
// Sahulat 911 - Terms of Service Screen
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
    title: '1. Acceptance of Terms',
    body:
      'By downloading, installing or using the Sahulat 911 mobile application you agree to be bound by these Terms of Service. If you do not agree, please uninstall the application immediately.',
  },
  {
    title: '2. Emergency Use Only',
    body:
      'Sahulat 911 is designed solely for genuine emergency situations. Misuse of the SOS feature, submission of false reports, or any prank activity may result in immediate account suspension and may be referred to the relevant law-enforcement authorities.',
  },
  {
    title: '3. Location Data',
    body:
      'The app collects precise location data during active emergency sessions to dispatch first responders to your position. Location data is transmitted securely, retained only for the duration of the incident, and deleted within 30 days of case closure.',
  },
  {
    title: '4. Account Responsibility',
    body:
      'You are responsible for maintaining the confidentiality of your credentials. Any activity that occurs under your account is your responsibility. Notify us immediately if you suspect unauthorized access.',
  },
  {
    title: '5. Limitation of Liability',
    body:
      'Sahulat 911 connects users with emergency services but cannot guarantee response times, which depend on first-responder availability and network conditions. The platform shall not be liable for indirect or consequential damages arising from delays beyond our control.',
  },
  {
    title: '6. Privacy',
    body:
      'We are committed to protecting your personal information. Please review our Privacy Policy for a detailed description of how we collect, use, and safeguard your data.',
  },
  {
    title: '7. Modifications',
    body:
      'We reserve the right to update these Terms at any time. Continued use of the application after changes constitutes acceptance of the revised Terms. We will notify users of material changes via in-app notification.',
  },
  {
    title: '8. Governing Law',
    body:
      'These Terms shall be governed by the laws of the Islamic Republic of Pakistan. Any disputes shall be subject to the exclusive jurisdiction of the competent courts in Islamabad.',
  },
];

const TermsOfServiceScreen = ({ navigation }) => {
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
          Terms of Service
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
          <MaterialCommunityIcons name="file-document-outline" size={28} color={colors.accent} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>
              Sahulat 911 Terms of Service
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

export default TermsOfServiceScreen;
