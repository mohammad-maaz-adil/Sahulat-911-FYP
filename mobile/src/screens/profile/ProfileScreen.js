// ============================================
// Sahulat 911 - Profile Screen
// View/edit profile + settings + logout
// Matches exact design #2
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';

const ProfileScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const accountDetails = [
    { icon: 'badge-account-horizontal-outline', label: 'Assigned Number', value: user?.id || user?.badgeId || 'ID not provided' },
    { icon: 'card-account-details-outline', label: 'CNIC', value: user?.cnic || 'CNIC not provided' },
    { icon: 'phone', label: 'Phone', value: user?.phoneNumber || user?.phone || 'Not provided' },
    { icon: 'email-outline', label: 'Email', value: user?.email || 'Not provided' },
    { icon: 'map-marker-outline', label: 'Address', value: user?.address || 'Not provided' },
  ];

  const emergencyContacts = user?.emergencyContacts && user.emergencyContacts.length > 0 
    ? user.emergencyContacts 
    : [];

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  const MenuRow = ({ label, onPress }) => (
    <TouchableOpacity
      style={styles.menuRow}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.medium }}>
        {label}
      </Text>
      <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatarCircle, { borderColor: colors.accent, backgroundColor: colors.surfaceLight }]}>
              <Text style={{ color: colors.text, fontSize: fonts.hero, fontWeight: fonts.bold }}>
                {getInitials(user?.fullName || 'John Doe')}
              </Text>
            </View>
            <TouchableOpacity style={[styles.editBadge, { backgroundColor: colors.accent, borderColor: colors.background }]} activeOpacity={0.8}>
              <MaterialCommunityIcons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={{ color: colors.text, fontSize: 28, fontWeight: fonts.bold, marginTop: spacing.lg }}>
            {user?.fullName || 'John Doe'}
          </Text>
          <Text style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, marginTop: 4 }}>
            {user?.id || user?.badgeId || 'No Assigned ID'}
          </Text>
        </View>

        {/* Account Details */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold }]}>
            ACCOUNT DETAILS
          </Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
            {accountDetails.map((item, index) => (
              <View
                key={index}
                style={[
                  styles.accountDetailRow,
                  index !== accountDetails.length - 1 && { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }
                ]}
              >
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                  <MaterialCommunityIcons name={item.icon} size={20} color={colors.textMuted} />
                </View>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={{ color: colors.textMuted, fontSize: fonts.xs, marginBottom: 2 }}>{item.label}</Text>
                  <Text style={{ color: colors.text, fontSize: fonts.md }} numberOfLines={1}>
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Emergency Contacts */}
        {user?.role === 'CITIZEN' && (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold }]}>
              EMERGENCY CONTACTS
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
              {emergencyContacts.length > 0 ? emergencyContacts.map((contact, index) => (
                <View
                  key={index}
                  style={[
                    styles.contactRow,
                    { borderLeftColor: colors.accent },
                    index !== emergencyContacts.length - 1 && { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }
                  ]}
                >
                  <View style={[styles.contactInitialsCircle, { backgroundColor: colors.accent }]}>
                    <Text style={{ color: '#FFF', fontSize: fonts.sm, fontWeight: fonts.bold }}>{getInitials(contact.name)}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>{contact.name}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: fonts.sm }}>{contact.relation}</Text>
                  </View>
                  <TouchableOpacity 
                    style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.05)' }]} 
                    activeOpacity={0.7}
                    onPress={() => Linking.openURL(`tel:${contact.phoneNumber.replace(/[^0-9+]/g, '')}`)}
                  >
                    <MaterialCommunityIcons name="phone" size={20} color={colors.text} />
                  </TouchableOpacity>
                </View>
              )) : (
                <View style={{ padding: spacing.xl, alignItems: 'center' }}>
                  <Text style={{ color: colors.textMuted, fontSize: fonts.sm }}>No emergency contacts added yet.</Text>
                </View>
              )}
              
              <TouchableOpacity style={styles.addContactButton} activeOpacity={0.7} onPress={() => navigation.navigate('EmergencyContacts')}>
                <MaterialCommunityIcons name="plus" size={20} color={colors.text} />
                <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.medium, marginLeft: spacing.sm }}>
                  Manage Contacts
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Options List */}
        <View style={[styles.sectionContainer, { marginTop: spacing.md }]}>
          <MenuRow label="Edit Profile" onPress={() => navigation.navigate('EditProfile')} />
          


          <MenuRow label="Notification Preferences" onPress={() => navigation.navigate('NotificationPreferences')} />
        </View>

        {/* Sign Out Button */}
        <View style={[styles.sectionContainer, { marginTop: spacing.xl }]}>
          <TouchableOpacity
            style={[
              styles.signOutButton,
              { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.3)', borderRadius: 12 }
            ]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="logout" size={20} color="#FF3B30" />
            <Text style={{ color: '#FF3B30', fontSize: fonts.md, fontWeight: fonts.bold, marginLeft: 8 }}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120, // Plus insets.bottom in inline style
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#111111', // Default, overridden inline with theme color
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  card: {
    overflow: 'hidden',
  },
  accountDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderLeftWidth: 4,
  },
  contactInitialsCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addContactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    borderStyle: 'dashed',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    gap: 8,
  },
});

export default ProfileScreen;
