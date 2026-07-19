// ============================================
// Sahulat 911 - Settings Screen
// App settings (theme, shake sensitivity, notifications, etc.)
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  Platform,
  Modal,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { resetSafetyPin } from '../../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { logout, user } = useAuth();
  
  const isCitizen = user?.role === 'CITIZEN' || !user;

  const [stealthModeEnabled, setStealthModeEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationTrackingEnabled, setLocationTrackingEnabled] = useState(true);
  const [panicShakeSensitivity, setPanicShakeSensitivity] = useState('High'); // Low, Medium, High

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const stealth = await AsyncStorage.getItem('@stealth_mode');
        const notifs = await AsyncStorage.getItem('@push_notifications');
        const tracking = await AsyncStorage.getItem('@location_tracking');
        const sensitivity = await AsyncStorage.getItem('@panic_sensitivity');

        if (stealth !== null) setStealthModeEnabled(stealth === 'true');
        if (notifs !== null) setNotificationsEnabled(notifs === 'true');
        if (tracking !== null) setLocationTrackingEnabled(tracking === 'true');
        if (sensitivity !== null) setPanicShakeSensitivity(sensitivity);
      } catch (err) {
        console.log('Failed to load settings from storage', err);
      }
    };
    loadSettings();
  }, []);

  const handleToggleStealthMode = async (value) => {
    setStealthModeEnabled(value);
    await AsyncStorage.setItem('@stealth_mode', String(value));
  };

  const handleToggleNotifications = async (value) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem('@push_notifications', String(value));
  };

  const handleToggleLocationTracking = async (value) => {
    setLocationTrackingEnabled(value);
    await AsyncStorage.setItem('@location_tracking', String(value));
  };

  // Reset PIN State
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinForm, setPinForm] = useState({ password: '', newPin: '' });
  const [isResetting, setIsResetting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);

  const handleResetPin = async () => {
    if (!pinForm.password || pinForm.newPin.length !== 4) {
      Alert.alert('Error', 'Please enter your password and a 4-digit PIN.');
      return;
    }
    setIsResetting(true);
    try {
      await resetSafetyPin(pinForm.password, pinForm.newPin);
      Alert.alert('Success', 'Safety PIN successfully reset.');
      setShowPinModal(false);
      setPinForm({ password: '', newPin: '' });
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to reset PIN.');
    } finally {
      setIsResetting(false);
    }
  };
  const handleSensitivityToggle = async () => {
    const options = ['Low', 'Medium', 'High'];
    const currentIndex = options.indexOf(panicShakeSensitivity);
    const nextIndex = (currentIndex + 1) % options.length;
    const newValue = options[nextIndex];
    setPanicShakeSensitivity(newValue);
    await AsyncStorage.setItem('@panic_sensitivity', newValue);
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout();
      }
    } else {
      Alert.alert(
        'Confirm Logout',
        'Are you sure you want to sign out?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: logout },
        ]
      );
    }
  };

  const SettingRow = ({ icon, label, description, rightElement, onPress }) => (
    <TouchableOpacity
      style={[styles.settingRow, { borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.accent} />
      </View>
      <View style={styles.textContainer}>
        <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }}>{label}</Text>
        {!!description && (
          <Text style={{ color: colors.textSecondary, fontSize: fonts.xs, marginTop: 2 }}>{description}</Text>
        )}
      </View>
      <View style={styles.rightContainer}>
        {rightElement}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold }}>
          Settings
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        

        {/* Emergency Preferences Section */}
        {isCitizen && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, marginTop: spacing.xl }]}>
              EMERGENCY PREFERENCES
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
              <SettingRow
                icon="vibrate"
                label="Panic Shake"
                description={`Sensitivity is set to: ${panicShakeSensitivity}`}
                onPress={handleSensitivityToggle}
                rightElement={<MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />}
              />
              <SettingRow
                icon="eye-off-outline"
                label="Stealth Mode SOS"
                description="Dim screen and silence audio instantly"
                rightElement={
                  <Switch
                    value={stealthModeEnabled}
                    onValueChange={handleToggleStealthMode}
                    trackColor={{ false: '#767577', true: colors.accent }}
                    thumbColor={stealthModeEnabled ? '#fff' : '#f4f3f4'}
                  />
                }
              />
            </View>
          </>
        )}

        {/* Privacy & Permissions Section */}
        <Text style={[styles.sectionTitle, { color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, marginTop: spacing.xl }]}>
          PRIVACY & PERMISSIONS
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
          <SettingRow
            icon="crosshairs-gps"
            label="Background Location"
            description="Allow live tracking during emergencies"
            rightElement={
              <Switch
                value={locationTrackingEnabled}
                onValueChange={handleToggleLocationTracking}
                trackColor={{ false: '#767577', true: colors.accent }}
                thumbColor={locationTrackingEnabled ? '#fff' : '#f4f3f4'}
              />
            }
          />
          <SettingRow
            icon="bell-outline"
            label="Push Notifications"
            description="Receive alerts and broadcast updates"
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: '#767577', true: colors.accent }}
                thumbColor={notificationsEnabled ? '#fff' : '#f4f3f4'}
              />
            }
          />
        </View>

        {/* Account Section */}
        <Text style={[styles.sectionTitle, { color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.bold, marginTop: spacing.xl }]}>
          ACCOUNT
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
          <SettingRow
            icon="shield-lock-outline"
            label="Change Password"
            onPress={() => navigation.navigate('ChangePassword')}
            rightElement={<MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />}
          />
          {isCitizen && (
            <SettingRow
              icon="form-textbox-password"
              label={user?.hasSafetyPin ? "Reset Safety PIN" : "Set Safety PIN"}
              description="For Safe Journey SOS override and to cancel emergency requests"
              onPress={() => setShowPinModal(true)}
              rightElement={<MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />}
            />
          )}
          <SettingRow
            icon="file-document-outline"
            label="Terms of Service"
            onPress={() => navigation.navigate('TermsOfService')}
            rightElement={<MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />}
          />
          <SettingRow
            icon="information-outline"
            label="About Sahulat 911"
            description="Version 1.0.0"
            onPress={() => navigation.navigate('About')}
            rightElement={<MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />}
          />
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.3)' }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="logout" size={20} color="#FF3B30" />
          <Text style={[styles.logoutText, { color: '#FF3B30', fontSize: fonts.md, fontWeight: fonts.bold }]}>
            Sign Out
          </Text>
        </TouchableOpacity>

        {/* Reset PIN Modal */}
        <Modal visible={showPinModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.text, fontSize: fonts.lg }]}>Reset Safety PIN</Text>
              <Text style={{ color: colors.textSecondary, marginBottom: spacing.lg, fontSize: fonts.sm }}>
                Enter your account password to verify your identity, then set a new 4-digit Safety PIN.
              </Text>
              
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.background }]}>
                <TextInput
                  style={[styles.input, { flex: 1, color: colors.text, borderWidth: 0, marginBottom: 0, paddingRight: 40 }]}
                  placeholder="Account Password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={pinForm.password}
                  onChangeText={(text) => setPinForm(prev => ({ ...prev, password: text }))}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <MaterialCommunityIcons name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.background, marginBottom: 16 }]}>
                <TextInput
                  style={[styles.input, { flex: 1, color: colors.text, borderWidth: 0, marginBottom: 0, paddingRight: 40 }]}
                  placeholder="New 4-Digit PIN"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry={!showNewPin}
                  value={pinForm.newPin}
                  onChangeText={(text) => setPinForm(prev => ({ ...prev, newPin: text }))}
                />
                <TouchableOpacity onPress={() => setShowNewPin(!showNewPin)} style={styles.eyeButton}>
                  <MaterialCommunityIcons name={showNewPin ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <View style={[styles.modalButtons, { flexDirection: 'row', gap: 12 }]}>
                <TouchableOpacity 
                  style={[styles.modalButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
                  onPress={() => {
                    setShowPinModal(false);
                    setPinForm({ password: '', newPin: '' });
                  }}
                  disabled={isResetting}
                >
                  <Text style={{ color: colors.textSecondary, fontWeight: fonts.bold }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.3)', borderWidth: 1, flexDirection: 'row', gap: 6 }]}
                  onPress={handleResetPin}
                  disabled={isResetting}
                  activeOpacity={0.8}
                >
                  {isResetting ? (
                    <ActivityIndicator color="#FF3B30" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="content-save-outline" size={18} color="#FF3B30" />
                      <Text style={{ color: '#FF3B30', fontWeight: fonts.bold }}>Save PIN</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  sectionTitle: {
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  rightContainer: {
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 32,
    marginBottom: 20,
    gap: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SettingsScreen;
