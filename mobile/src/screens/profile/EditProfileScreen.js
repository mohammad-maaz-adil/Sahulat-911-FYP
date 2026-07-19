import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import HeaderBar from '../../components/common/HeaderBar';
import { requestEmailChange, verifyEmailChange } from '../../services/authService';

const CustomInput = ({ label, value, onChangeText, placeholder, multiline = false, keyboardType = 'default', editable = true, theme }) => {
  const { colors, fonts, radius } = theme;
  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, { color: colors.textMuted, fontSize: fonts.xs }]}>{label}</Text>
      <View style={[styles.inputWrapper, { 
        backgroundColor: editable ? colors.surface : 'rgba(128,128,128,0.1)', 
        borderColor: colors.border,
        height: multiline ? 100 : 56,
        borderRadius: radius.md,
      }]}>
        <TextInput
          style={[styles.input, { color: editable ? colors.text : colors.textMuted, fontSize: fonts.md }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          multiline={multiline}
          keyboardType={keyboardType}
          textAlignVertical={multiline ? 'top' : 'center'}
          editable={editable}
        />
      </View>
    </View>
  );
};

const EditProfileScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    cnic: user?.cnic || '',
    phoneNumber: user?.phoneNumber || user?.phone || '',
    address: user?.address || '',
    bloodType: user?.bloodType || '',
    medicalConditions: user?.medicalConditions || '',
  });

  const [saving, setSaving] = useState(false);

  // Email Change State
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [currentEmail, setCurrentEmail] = useState(user?.email || '');

  const handleSave = async () => {
    if (!formData.fullName.trim() || !formData.phoneNumber.trim()) {
      Alert.alert('Validation Error', 'Full Name and Phone Number are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile(formData);
      if (res.success) {
        Alert.alert('Success', 'Profile updated successfully.');
        navigation.goBack();
      } else {
        Alert.alert('Error', res.message || 'Failed to update profile.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestEmailChange = async () => {
    if (!newEmail.trim() || !newEmail.includes('@')) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }
    if (newEmail.toLowerCase() === currentEmail.toLowerCase()) {
      Alert.alert('Validation Error', 'This is already your current email address.');
      return;
    }

    setEmailLoading(true);
    try {
      const res = await requestEmailChange(newEmail);
      if (res.status === 'success') {
        setEmailModalVisible(false);
        setOtpModalVisible(true);
      } else {
        Alert.alert('Error', res.message || 'Failed to send OTP.');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Unable to request email change.';
      Alert.alert('Error', errorMsg);
    } finally {
      setEmailLoading(false);
    }
  };

  const handleVerifyEmailChange = async () => {
    if (otpCode.length !== 6) {
      Alert.alert('Validation Error', 'Please enter a 6-digit OTP code.');
      return;
    }

    setEmailLoading(true);
    try {
      const res = await verifyEmailChange(otpCode);
      if (res.status === 'success') {
        setCurrentEmail(res.data.email);
        setOtpModalVisible(false);
        setNewEmail('');
        setOtpCode('');
        Alert.alert('Success', 'Email updated successfully.');
      } else {
        Alert.alert('Error', res.message || 'Invalid OTP.');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Unable to verify OTP.';
      Alert.alert('Error', errorMsg);
    } finally {
      setEmailLoading(false);
    }
  };



  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <HeaderBar 
        title="Edit Profile" 
        onBack={() => navigation.goBack()} 
        rightLabel="Save"
        onRight={handleSave}
      />

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: fonts.sm }]}>PERSONAL INFORMATION</Text>
          
          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="FULL NAME *" 
            value={formData.fullName} 
            onChangeText={(text) => setFormData({...formData, fullName: text})} 
            placeholder="John Doe" 
          />
          
          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="CNIC / NATIONAL ID" 
            value={formData.cnic} 
            onChangeText={(text) => setFormData({...formData, cnic: text})} 
            placeholder="XXXXX-XXXXXXX-X" 
            keyboardType="number-pad"
          />

          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="PHONE NUMBER *" 
            value={formData.phoneNumber} 
            onChangeText={(text) => setFormData({...formData, phoneNumber: text})} 
            placeholder="+92 3XX XXXXXXX" 
            keyboardType="phone-pad"
          />
          
          {/* Email Address with Edit Icon */}
          <View style={styles.inputContainer}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={[styles.label, { color: colors.textMuted, fontSize: fonts.xs, marginBottom: 0 }]}>EMAIL ADDRESS</Text>
              <TouchableOpacity onPress={() => setEmailModalVisible(true)}>
                <Text style={{ color: colors.primary, fontSize: fonts.sm, fontWeight: 'bold' }}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputWrapper, { 
              backgroundColor: 'rgba(128,128,128,0.1)', 
              borderColor: colors.border,
              height: 56,
              borderRadius: radius.md,
            }]}>
              <TextInput
                style={[styles.input, { color: colors.textMuted, fontSize: fonts.md }]}
                value={currentEmail}
                editable={false}
              />
            </View>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
              Email address requires verification to change.
            </Text>
          </View>

          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="HOME ADDRESS" 
            value={formData.address} 
            onChangeText={(text) => setFormData({...formData, address: text})} 
            placeholder="House #, Street, City" 
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: fonts.sm }]}>MEDICAL INFORMATION</Text>
          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="BLOOD TYPE" 
            value={formData.bloodType} 
            onChangeText={(text) => setFormData({...formData, bloodType: text})} 
            placeholder="e.g. O+, A-, B+" 
          />
          <CustomInput 
            theme={{ colors, fonts, radius }}
            label="MEDICAL CONDITIONS / ALLERGIES" 
            value={formData.medicalConditions} 
            onChangeText={(text) => setFormData({...formData, medicalConditions: text})} 
            placeholder="List any important conditions responders should know about" 
            multiline
          />
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: colors.primary, borderRadius: radius.md }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>Save Profile</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Request Email Change Modal */}
      <Modal visible={emailModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: fonts.lg, fontWeight: 'bold', color: colors.text, marginBottom: spacing.md }}>Change Email Address</Text>
            <Text style={{ color: colors.textSecondary, marginBottom: spacing.lg }}>Enter your new email address. We will send a 6-digit verification code to confirm it.</Text>
            
            <View style={[styles.inputWrapper, { borderColor: colors.border, borderRadius: radius.md, height: 50, marginBottom: spacing.xl }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="new.email@example.com"
                placeholderTextColor={colors.textMuted}
                value={newEmail}
                onChangeText={setNewEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.md }}>
              <TouchableOpacity onPress={() => setEmailModalVisible(false)} style={{ padding: spacing.md }}>
                <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleRequestEmailChange} style={{ padding: spacing.md, backgroundColor: colors.primary, borderRadius: radius.sm }} disabled={emailLoading}>
                {emailLoading ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Send OTP</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Verify Email Change Modal */}
      <Modal visible={otpModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: fonts.lg, fontWeight: 'bold', color: colors.text, marginBottom: spacing.md }}>Verify New Email</Text>
            <Text style={{ color: colors.textSecondary, marginBottom: spacing.lg }}>Enter the 6-digit code sent to {newEmail}</Text>
            
            <View style={[styles.inputWrapper, { borderColor: colors.border, borderRadius: radius.md, height: 60, marginBottom: spacing.xl, justifyContent: 'center' }]}>
              <TextInput
                style={{ flex: 1, paddingHorizontal: 16, color: colors.text, fontSize: 32, letterSpacing: 8, textAlign: 'center', fontWeight: 'bold' }}
                placeholder="000000"
                placeholderTextColor={colors.textMuted}
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.md }}>
              <TouchableOpacity onPress={() => setOtpModalVisible(false)} style={{ padding: spacing.md }}>
                <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleVerifyEmailChange} style={{ padding: spacing.md, backgroundColor: colors.primary, borderRadius: radius.sm }} disabled={emailLoading}>
                {emailLoading ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Verify & Update</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { marginTop: 24 },
  sectionTitle: { fontWeight: 'bold', letterSpacing: 1, marginBottom: 16 },
  inputContainer: { marginBottom: 16 },
  label: { fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  inputWrapper: { borderWidth: 1, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16 },
  saveButton: { padding: 16, alignItems: 'center', marginTop: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', padding: 24, borderRadius: 16 },
});

export default EditProfileScreen;
