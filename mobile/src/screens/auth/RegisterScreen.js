// ============================================
// Sahulat 911 - Register Screen
// Shield icon + glass card + CNIC + strength meter
// Matches design file #4
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { registerUser } from '../../services/authService';
import FormInput from '../../components/inputs/FormInput';
import GlassCard from '../../components/common/GlassCard';
import AnimatedButton from '../../components/common/AnimatedButton';
import HeaderBar from '../../components/common/HeaderBar';
import PasswordStrengthIndicator from '../../components/common/PasswordStrengthIndicator';
import { isValidEmail, isValidPhone } from '../../utils/helpers';
const DropdownField = ({ label, value, options, onSelect, placeholder, icon }) => {
  const { colors, isDark } = useTheme();
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();
  
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4 }}>
        {label}
      </Text>
      <TouchableOpacity 
        style={{
          borderBottomWidth: 1,
          borderBottomColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
          paddingVertical: 12,
          paddingHorizontal: 4,
          flexDirection: 'row',
          alignItems: 'center'
        }}
        onPress={() => setVisible(true)}
      >
        {icon && <MaterialCommunityIcons name={icon} size={20} color={colors.textSecondary} style={{ marginRight: 10 }} />}
        <Text style={{ color: value ? colors.text : colors.textSecondary, fontSize: 16, flex: 1 }}>
          {value ? options.find(o => o.value === value)?.label : placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
      
      <Modal visible={visible} transparent animationType="fade" statusBarTranslucent hardwareAccelerated>
        <TouchableOpacity 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <View style={{ backgroundColor: colors.surface || (isDark ? '#1C1C1E' : '#FFFFFF'), borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Math.max(insets.bottom + 16, 24), maxHeight: '80%', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 10 }}>
            {/* Handle/Pill for Bottom Sheet */}
            <View style={{ width: 40, height: 5, backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)', borderRadius: 3, alignSelf: 'center', marginBottom: 20 }} />
            
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>Select {label}</Text>
            
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
              {options.map((opt, index) => {
                const isSelected = value === opt.value;
                return (
                  <TouchableOpacity 
                    key={opt.value}
                    style={{ 
                      paddingVertical: 16, 
                      paddingHorizontal: 16,
                      marginBottom: 8,
                      borderRadius: 12,
                      backgroundColor: isSelected ? (isDark ? 'rgba(255,67,67,0.1)' : 'rgba(255,67,67,0.05)') : 'transparent',
                      borderWidth: 1, 
                      borderColor: isSelected ? (colors.accent || '#FF4343') : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'),
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                    onPress={() => { onSelect(opt.value); setVisible(false); }}
                  >
                    <Text style={{ color: isSelected ? (colors.accent || '#FF4343') : colors.text, fontSize: 16, fontWeight: isSelected ? '700' : '500' }}>
                      {opt.label}
                    </Text>
                    {isSelected && <MaterialCommunityIcons name="check-circle" size={20} color={colors.accent || '#FF4343'} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const RegisterScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const [form, setForm] = useState({
    fullName: '',
    cnic: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Fleet Personnel Addition
  const [registrationType, setRegistrationType] = useState('CITIZEN'); // CITIZEN or PERSONNEL
  const [department, setDepartment] = useState('POLICE'); // POLICE, AMBULANCE, FIRE, RESCUE
  
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: null });
  };

  const handleCnicChange = (text) => {
    const digits = text.replace(/\D/g, '');
    let formatted = '';
    if (digits.length <= 5) {
      formatted = digits;
    } else if (digits.length <= 12) {
      formatted = digits.slice(0, 5) + '-' + digits.slice(5);
    } else {
      formatted = digits.slice(0, 5) + '-' + digits.slice(5, 12) + '-' + digits.slice(12, 13);
    }
    updateField('cnic', formatted);
  };

  const handlePhoneChange = (text) => {
    const digits = text.replace(/\D/g, '');
    let formatted = '';
    if (digits.length <= 4) {
      formatted = digits;
    } else {
      formatted = digits.slice(0, 4) + '-' + digits.slice(4, 11);
    }
    updateField('phoneNumber', formatted);
  };

  // Password match status for real-time feedback
  const getPasswordMatchStatus = () => {
    if (!form.confirmPassword) return null; // Don't show anything if empty
    if (form.password === form.confirmPassword) {
      return { match: true, text: 'Passwords matched', color: '#34C759' };
    }
    return { match: false, text: 'Passwords do not match', color: '#FF453A' };
  };

  const passwordMatchStatus = getPasswordMatchStatus();

  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!form.cnic.trim()) newErrors.cnic = 'CNIC is required';
    else if (form.cnic.replace(/\D/g, '').length !== 13) newErrors.cnic = 'Invalid CNIC format';
    if (!form.phoneNumber.trim()) newErrors.phoneNumber = 'Mobile number is required';
    else if (!isValidPhone(form.phoneNumber.replace(/-/g, ''))) newErrors.phoneNumber = 'Invalid phone number';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!isValidEmail(form.email)) newErrors.email = 'Invalid email format';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 8) newErrors.password = 'Min 8 characters required';
    else {
      const specialCharRegex = /[!@#$%^&*]/;
      if (!specialCharRegex.test(form.password)) newErrors.password = 'Must contain a special character';
    }
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = "Passwords don't match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await registerUser({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phoneNumber: form.phoneNumber.replace(/-/g, '').trim(),
        password: form.password,
        cnic: form.cnic.trim(),
        registrationType,
        department: registrationType === 'PERSONNEL' ? department : undefined,
      });

      if (result.status === 'success') {
        if (registrationType === 'PERSONNEL') {
            // Show reference number modal
            setReferenceNumber(result.data?.id || 'REQ-UNKNOWN');
            setSuccessModalVisible(true);
        } else {
            // Citizen flow
            navigation.navigate('VerifyAccount', {
              token: result.token,
              email: form.email.trim().toLowerCase(),
              phoneNumber: form.phoneNumber.replace(/-/g, '').trim(),
              fullName: form.fullName.trim(),
            });
        }
      } else {
        Alert.alert('Registration Failed', result.message || 'Unable to create account. Please try again.');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.userMessage || 'Unable to register. Please check your connection.';
      Alert.alert('Registration Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HeaderBar
        title="Register"
        onBack={() => navigation.navigate('Welcome')}
      />

      <Modal
        visible={successModalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
             <View style={styles.modalIconContainer}>
                <MaterialCommunityIcons name="check-decagram" size={50} color={colors.accent || '#10b981'} />
             </View>
             <Text style={[styles.modalTitle, { color: colors.text }]}>Application Submitted!</Text>
             <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
                Your application to join the emergency fleet has been received. Please keep your reference number safe. You will be able to log in once an administrator approves your request.
             </Text>
             <View style={styles.refContainer}>
                <Text style={styles.refLabel}>REFERENCE NO.</Text>
                <Text style={styles.refValue}>{referenceNumber}</Text>
             </View>
             <TouchableOpacity 
               style={[styles.modalButton, { backgroundColor: colors.accent || '#10b981' }]}
               onPress={() => {
                 setSuccessModalVisible(false);
                 navigation.navigate('Login');
               }}
             >
                <Text style={styles.modalButtonText}>Return to Login</Text>
             </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: spacing.xxl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerSection}>
            <View
              style={[
                styles.shieldCircle,
                {
                  borderColor: isDark
                    ? 'rgba(100, 75, 75, 0.4)'
                    : 'rgba(180, 150, 150, 0.3)',
                },
              ]}
            >
              <MaterialCommunityIcons
                name="shield-outline"
                size={40}
                color={colors.textRose || '#D4A5A5'}
              />
            </View>
            <Text
              style={{
                color: colors.text,
                fontSize: fonts.xxl + 4,
                fontWeight: fonts.bold,
                marginTop: spacing.lg,
                marginBottom: spacing.xs,
              }}
            >
              Create Account
            </Text>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: fonts.md,
                marginBottom: spacing.lg,
              }}
            >
              Sahulat 911 Emergency Services
            </Text>
            
          </View>

          <GlassCard style={{ marginBottom: spacing.xxl }}>
            <DropdownField
              label="Registration Type"
              value={registrationType}
              options={[
                { label: 'Citizen', value: 'CITIZEN' },
                { label: 'Fleet Personnel', value: 'PERSONNEL' }
              ]}
              onSelect={setRegistrationType}
              placeholder="Select registration type"
              icon="account-group-outline"
            />

            {registrationType === 'PERSONNEL' && (
              <DropdownField
                label="Department"
                value={department}
                options={[
                  { label: 'Police Department', value: 'POLICE' },
                  { label: 'Ambulance / EMS', value: 'AMBULANCE' },
                  { label: 'Fire Department', value: 'FIRE' },
                  { label: 'Rescue Services', value: 'RESCUE' }
                ]}
                onSelect={setDepartment}
                placeholder="Select your department"
                icon="shield-star-outline"
              />
            )}

            <FormInput
              label="Full Name"
              value={form.fullName}
              onChangeText={(v) => updateField('fullName', v)}
              placeholder="Enter your full name"
              error={errors.fullName}
              autoCapitalize="words"
              variant="underline"
            />

            <FormInput
              label="CNIC / National ID"
              value={form.cnic}
              onChangeText={handleCnicChange}
              placeholder="XXXXX-XXXXXXX-X"
              error={errors.cnic}
              keyboardType="number-pad"
              maxLength={15}
              variant="underline"
            />

            <FormInput
              label="Mobile Number"
              value={form.phoneNumber}
              onChangeText={handlePhoneChange}
              placeholder="03XX-XXXXXXX"
              error={errors.phoneNumber}
              keyboardType="phone-pad"
              maxLength={12}
              variant="underline"
            />

            <FormInput
              label="Email Address"
              value={form.email}
              onChangeText={(v) => updateField('email', v)}
              placeholder="name@example.com"
              error={errors.email}
              keyboardType="email-address"
              variant="underline"
            />

            <FormInput
              label="Password"
              value={form.password}
              onChangeText={(v) => updateField('password', v)}
              placeholder="Create a strong password"
              error={errors.password}
              secureTextEntry
              variant="underline"
            />
            <PasswordStrengthIndicator password={form.password} />

            <FormInput
              label="Confirm Password"
              value={form.confirmPassword}
              onChangeText={(v) => updateField('confirmPassword', v)}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
              secureTextEntry
              variant="underline"
            />

            {/* Real-time password match indicator */}
            {passwordMatchStatus && (
              <View style={styles.matchIndicator}>
                <MaterialCommunityIcons
                  name={passwordMatchStatus.match ? 'check-circle' : 'close-circle'}
                  size={16}
                  color={passwordMatchStatus.color}
                />
                <Text style={[styles.matchText, { color: passwordMatchStatus.color }]}>
                  {passwordMatchStatus.text}
                </Text>
              </View>
            )}

            <AnimatedButton
              onPress={handleRegister}
              disabled={isLoading}
              style={{
                borderRadius: radius.lg,
                overflow: 'hidden',
                marginTop: spacing.xl,
              }}
            >
              <LinearGradient
                colors={gradients.primary || ['#FF4343', '#D32F2F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.registerGradient}
              >
                {isLoading ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.registerText}> Creating Account...</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.registerText}>Register Account</Text>
                    <MaterialCommunityIcons
                      name="arrow-right"
                      size={22}
                      color="#FFFFFF"
                      style={{ marginLeft: 8 }}
                    />
                  </>
                )}
              </LinearGradient>
            </AnimatedButton>
          </GlassCard>

          <View style={styles.footer}>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.md }}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text
                style={{
                  color: colors.accent,
                  fontSize: fonts.md,
                  fontWeight: fonts.bold,
                }}
              >
                Log In
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 20,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  shieldCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  registerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  registerText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  matchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -8,
    marginBottom: 8,
    gap: 6,
  },
  matchText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  toggleTextActive: {
    color: '#fff',
  },
  deptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  deptChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  deptChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#888',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },
  modalMessage: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  refContainer: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  refLabel: {
    fontSize: 10,
    color: '#888',
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  refValue: {
    fontSize: 20,
    color: '#10b981',
    fontWeight: '900',
    letterSpacing: 2,
  },
  modalButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
});

export default RegisterScreen;