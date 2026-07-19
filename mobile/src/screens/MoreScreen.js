// ============================================
// Sahulat 911 - More / Settings Screen
// App info, emergency contacts, settings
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
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const EMERGENCY_CONTACTS = [
  { label: 'Police Emergency', number: '15', icon: 'shield-account', color: '#3B82F6' },
  { label: 'Rescue / Fire', number: '1122', icon: 'fire-truck', color: '#F97316' },
  { label: 'Ambulance (Edhi)', number: '115', icon: 'ambulance', color: '#EF4444' },
  { label: 'Ambulance (Chippa)', number: '1021', icon: 'hospital', color: '#EF4444' },
];

const MENU_ITEMS = [
  { label: 'Emergency Preparedness Guide', icon: 'book-open-variant', screen: null },
  { label: 'Safe Check-In', icon: 'check-circle-outline', screen: 'SafeCheckIn' },
  { label: 'Family Safety Circle', icon: 'account-group-outline', screen: 'FamilySafetyCircle' },
  { label: 'Nearby Emergency Services', icon: 'hospital-building', screen: null },
  { label: 'About Sahulat 911', icon: 'information', screen: null },
  { label: 'Notifications', icon: 'bell-outline', screen: null },
  { label: 'Privacy Policy', icon: 'shield-lock-outline', screen: null },
  { label: 'Terms of Service', icon: 'file-document-outline', screen: null },
  { label: 'Help & Support', icon: 'help-circle-outline', screen: null },
];

const MoreScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const handleCall = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <LinearGradient colors={gradients.hero} style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.md }}>
          <Text style={{ color: colors.text, fontSize: fonts.xxl, fontWeight: fonts.bold }}>More</Text>
        </View>

        {/* Emergency Contacts */}
        <View style={{ marginBottom: spacing.xxl }}>
          <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Emergency Contacts</Text>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginBottom: spacing.lg }}>Tap to call directly</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {EMERGENCY_CONTACTS.map((contact, i) => (
              <TouchableOpacity
                key={i}
                style={{
                  width: '47%',
                  backgroundColor: colors.surfaceGlass,
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  alignItems: 'center',
                  ...shadows.sm,
                }}
                onPress={() => handleCall(contact.number)}
                activeOpacity={0.7}
              >
                <View style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: spacing.sm,
                  backgroundColor: `${contact.color}15`
                }}>
                  <MaterialCommunityIcons name={contact.icon} size={24} color={contact.color} />
                </View>
                <Text style={{ color: colors.text, fontSize: fonts.sm, fontWeight: fonts.medium, textAlign: 'center', marginBottom: spacing.xs }} numberOfLines={1}>{contact.label}</Text>
                <Text style={{ color: colors.accent, fontSize: fonts.xl, fontWeight: fonts.bold }}>{contact.number}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Menu items */}
        <View style={{ marginBottom: spacing.xxl }}>
          <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Settings & Info</Text>

          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.surfaceGlassLight,
                borderRadius: radius.md,
                padding: spacing.lg,
                marginBottom: spacing.sm,
                borderWidth: 1,
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                gap: spacing.md,
              }}
              activeOpacity={0.7}
              onPress={() => item.screen && navigation.navigate(item.screen)}
            >
              <MaterialCommunityIcons name={item.icon} size={22} color={colors.textSecondary} />
              <Text style={{ flex: 1, color: colors.text, fontSize: fonts.md, fontWeight: fonts.medium }}>{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* App info */}
        <View style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <View style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.surfaceGlassLight,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.md,
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          }}>
            <MaterialCommunityIcons name="shield-alert" size={24} color={colors.secondary} />
          </View>
          <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.xs }}>Sahulat 911</Text>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginBottom: spacing.sm }}>Version 1.0.0</Text>
          <Text style={{ color: colors.textMuted, fontSize: fonts.xs, textAlign: 'center' }}>
            © 2026 Sahulat 911 Emergency Response System
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24, // spacing.xl
    paddingBottom: 100,
  },
});

export default MoreScreen;
