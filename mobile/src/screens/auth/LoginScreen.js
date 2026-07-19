// ============================================
// Sahulat 911 - Login Screen
// Glass card + CNIC/Responder ID + Remember Me
// Matches design file #2
// ============================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Switch,
  ActivityIndicator,
  Modal,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';

// Calculate navigation bar height so footer stays above soft-nav buttons
const windowHeight = Dimensions.get('window').height;
const screenHeight = Dimensions.get('screen').height;
const navBarHeight = screenHeight - windowHeight;
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/inputs/FormInput';
import GlassCard from '../../components/common/GlassCard';
import AnimatedButton from '../../components/common/AnimatedButton';
import HeaderBar from '../../components/common/HeaderBar';

const LoginScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const { login } = useAuth();
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [pendingApprovalVisible, setPendingApprovalVisible] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  
  const popupScale = React.useRef(new Animated.Value(0)).current;
  const popupOpacity = React.useRef(new Animated.Value(0)).current;

  // Load remembered credentials
  useEffect(() => {
    const loadRemembered = async () => {
      try {
        const remembered = await AsyncStorage.getItem('remember_me');
        if (remembered) {
          const data = JSON.parse(remembered);
          setAdminId(data.adminId || '');
          setRememberMe(true);
        }
      } catch {}
    };
    loadRemembered();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!adminId.trim()) newErrors.adminId = 'CNIC or Responder ID is required';
    if (!password) newErrors.password = 'Password is required';
    if (password && password.length < 6) newErrors.password = 'Password too short';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setIsLoading(true);
    setIsSuccess(false);
    setShowPopup(true);
    
    // reset animation
    popupScale.setValue(0);
    popupOpacity.setValue(0);

    Animated.parallel([
      Animated.spring(popupScale, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: false,
      }),
      Animated.timing(popupOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start();

    try {
      // Save/clear remember me
      if (rememberMe) {
        await AsyncStorage.setItem(
          'remember_me',
          JSON.stringify({ adminId: adminId.trim() })
        );
      } else {
        await AsyncStorage.removeItem('remember_me');
      }

      const result = await login(adminId.trim(), password);
      if (result.success) {
        if (result.needsVerification) {
          // User is pending, redirect to verification flow
          closePopup();
          const ud = result.data;
          navigation.navigate('VerifyAccount', {
            token: result.token,
            email: ud.email,
            phoneNumber: ud.phoneNumber,
            fullName: ud.fullName,
          });
        } else {
          setIsSuccess(true);
        }
      } else {
        closePopup();
        Alert.alert('Login Failed', result.message || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      closePopup();
      if (error.pendingRequest) {
        setReferenceNumber(error.referenceNumber || 'N/A');
        setTimeout(() => setPendingApprovalVisible(true), 300);
      } else {
        Alert.alert(
          'Error',
          error.userMessage || 'Unable to connect. Please check your connection.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    Animated.parallel([
      Animated.timing(popupScale, { toValue: 0, duration: 200, easing: Easing.in(Easing.ease), useNativeDriver: false }),
      Animated.timing(popupOpacity, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]).start(() => {
      setShowPopup(false);
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* Header bar */}
      <HeaderBar
        title="Sahulat 911"
        onBack={() => navigation.goBack()}
      />

      {/* Pending Approval Modal */}
      <Modal
        visible={pendingApprovalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
             <View style={[styles.modalIconContainer, { backgroundColor: 'rgba(234, 179, 8, 0.1)' }]}>
                <MaterialCommunityIcons name="clock-outline" size={50} color="#eab308" />
             </View>
             <Text style={[styles.modalTitle, { color: colors.text }]}>Request Pending</Text>
             <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
                Your application is currently pending admin approval. You will be able to log in once your request is accepted.
             </Text>
             <View style={styles.refContainer}>
                <Text style={styles.refLabel}>REFERENCE NO.</Text>
                <Text style={[styles.refValue, { color: '#eab308' }]}>{referenceNumber}</Text>
             </View>
             <TouchableOpacity 
               style={[styles.modalButton, { backgroundColor: '#eab308' }]}
               onPress={() => setPendingApprovalVisible(false)}
             >
                <Text style={[styles.modalButtonText, { color: '#000' }]}>Return to Login</Text>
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
          <View style={{ flex: 1, justifyContent: 'center' }}>
            {/* Glass Card Form */}
            <GlassCard style={{ marginBottom: spacing.xxl }}>
              {/* Title */}
              <Text
                style={{
                  color: colors.text,
                  fontSize: fonts.xxl + 4,
                  fontWeight: fonts.bold,
                  marginBottom: spacing.xs,
                }}
              >
                Welcome Back
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: fonts.md,
                  marginBottom: spacing.xxxl,
                }}
              >
                Access your emergency dashboard.
              </Text>

              {/* Email / CNIC / Responder ID */}
              <FormInput
                label="Email / CNIC / Responder ID"
                icon="card-account-details-outline"
                value={adminId}
                onChangeText={(text) => {
                  setAdminId(text);
                  if (errors.adminId) setErrors({ ...errors, adminId: null });
                }}
                placeholder="00000-0000000-0"
                error={errors.adminId}
                autoCapitalize="none"
                variant="underline"
              />

              {/* Password — with Forgot Password in label row */}
              <View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: spacing.sm,
                  }}
                >
                  <Text
                    style={{
                      color: colors.textRose || colors.textSecondary,
                      fontSize: fonts.sm,
                      fontWeight: fonts.medium,
                      letterSpacing: 0.3,
                    }}
                  >
                    Password
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('ForgotPassword')}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text
                      style={{
                        color: colors.accent,
                        fontSize: fonts.sm,
                        fontWeight: fonts.semibold,
                      }}
                    >
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    marginBottom: spacing.lg,
                  }}
                >
                  <FormInput
                    icon="lock-outline"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errors.password) setErrors({ ...errors, password: null });
                    }}
                    placeholder="••••••••"
                    error={errors.password}
                    secureTextEntry
                    variant="underline"
                  />
                </View>
              </View>

              {/* Remember Me toggle */}
              <View style={styles.rememberRow}>
                <Switch
                  value={rememberMe}
                  onValueChange={setRememberMe}
                  trackColor={{
                    false: colors.toggleInactive || colors.border,
                    true: colors.accent,
                  }}
                  thumbColor={rememberMe ? '#FFFFFF' : '#999'}
                  style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
                />
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: fonts.md,
                    fontWeight: fonts.medium,
                    marginLeft: spacing.sm,
                  }}
                >
                  Remember Me
                </Text>
              </View>

              {/* Secure Login button */}
              <AnimatedButton
                onPress={handleLogin}
                disabled={isLoading || isSuccess}
                style={{
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                  marginTop: spacing.xl,
                  ...shadows.md,
                }}
              >
                {isSuccess ? (
                  <View
                    style={[
                      styles.loginGradient,
                      {
                        backgroundColor: colors.background,
                        borderWidth: 1.5,
                        borderColor: colors.accent,
                        borderRadius: radius.lg,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="check"
                      size={24}
                      color={colors.accent}
                    />
                    <Text style={[styles.loginText, { color: colors.accent }]}>Access Granted</Text>
                  </View>
                ) : isLoading ? (
                  <LinearGradient
                    colors={gradients.button}
                    style={styles.loginGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.loginText}>Authenticating...</Text>
                  </LinearGradient>
                ) : (
                  <LinearGradient
                    colors={gradients.button}
                    style={styles.loginGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <MaterialCommunityIcons
                      name="shield-check"
                      size={22}
                      color="#FFFFFF"
                    />
                    <Text style={styles.loginText}>Secure Login</Text>
                  </LinearGradient>
                )}
              </AnimatedButton>
            </GlassCard>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={{ color: colors.textSecondary, fontSize: fonts.md }}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: fonts.md,
                    fontWeight: fonts.bold,
                  }}
                >
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Authentication Popup */}
      <Modal
        visible={showPopup}
        transparent
        animationType="none"
      >
        <View style={styles.popupOverlay}>
          <Animated.View
            style={[
              styles.popupContainer,
              {
                backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
                transform: [{ scale: popupScale }],
                opacity: popupOpacity,
                borderColor: isSuccess ? 'rgba(34, 197, 94, 0.5)' : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
                shadowColor: isSuccess ? '#22C55E' : '#000',
              },
            ]}
          >
            {isSuccess ? (
              <>
                <View style={[styles.popupIconCircle, { backgroundColor: '#22C55E', shadowColor: '#22C55E' }]}>
                  <MaterialCommunityIcons name="check" size={40} color="#FFFFFF" />
                </View>
                <Text style={[styles.popupTitle, { color: colors.text }]}>Access Granted</Text>
                <Text style={[styles.popupSubtitle, { color: colors.textSecondary }]}>Secure connection established.</Text>
              </>
            ) : (
              <>
                <View style={[styles.popupIconCircle, { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.accent }]}>
                  <ActivityIndicator size="large" color={colors.accent} />
                </View>
                <Text style={[styles.popupTitle, { color: colors.text }]}>Authenticating...</Text>
                <Text style={[styles.popupSubtitle, { color: colors.textSecondary }]}>Verifying your credentials</Text>
              </>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    // Extra bottom padding keeps the footer above in-display nav buttons
    paddingBottom: navBarHeight + 24,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    paddingBottom: 8,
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
    fontWeight: '800',
    fontSize: 15,
  },
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  popupContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 20,
  },
  popupIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  popupTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  popupSubtitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 15,
    textAlign: 'center',
  },
});

export default LoginScreen;
