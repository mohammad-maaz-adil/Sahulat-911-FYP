// ============================================
// Sahulat 911 - Safe Journey PIN Setup
// Set or change 4-digit safety PIN
// ============================================

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { setSafetyPIN } from '../../services/safetyService';
import LoadingOverlay from '../../components/common/LoadingOverlay';

const PIN_LENGTH = 4;

const SafeJourneyPINScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [pin, setPin] = useState(Array(PIN_LENGTH).fill(''));
  const [confirmPin, setConfirmPin] = useState(Array(PIN_LENGTH).fill(''));
  const [step, setStep] = useState(1); // 1 = enter pin, 2 = confirm pin
  const [isLoading, setIsLoading] = useState(false);
  const inputs = useRef([]);

  const handleChange = (text, index, isConfirm) => {
    const currentArray = isConfirm ? [...confirmPin] : [...pin];
    currentArray[index] = text;
    
    if (isConfirm) {
      setConfirmPin(currentArray);
    } else {
      setPin(currentArray);
    }

    // Auto-focus next
    if (text && index < PIN_LENGTH - 1) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    const currentArray = step === 2 ? confirmPin : pin;
    if (e.nativeEvent.key === 'Backspace' && !currentArray[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      if (pin.join('').length < PIN_LENGTH) {
        Alert.alert('Error', 'Please enter a 4-digit PIN.');
        return;
      }
      setStep(2);
      // Reset focus to first input
      setTimeout(() => inputs.current[0]?.focus(), 100);
    } else {
      if (confirmPin.join('').length < PIN_LENGTH) {
        Alert.alert('Error', 'Please confirm your 4-digit PIN.');
        return;
      }
      
      const pinCode = pin.join('');
      const confirmCode = confirmPin.join('');

      if (pinCode !== confirmCode) {
        Alert.alert('Error', 'PINs do not match. Please try again.');
        setConfirmPin(Array(PIN_LENGTH).fill(''));
        inputs.current[0]?.focus();
        return;
      }

      setIsLoading(true);
      const success = await setSafetyPIN(pinCode);
      setIsLoading(false);

      if (success) {
        Alert.alert(
          'PIN Set Successfully',
          'Your safety PIN has been saved. You can now use Safe Journey Mode.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', 'Failed to save PIN. Please try again.');
      }
    }
  };

  const currentOtpArray = step === 1 ? pin : confirmPin;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <LoadingOverlay visible={isLoading} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => {
              if (step === 2) {
                setStep(1);
                setConfirmPin(Array(PIN_LENGTH).fill(''));
              } else {
                navigation.goBack();
              }
            }}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="shield-key" size={40} color={colors.accent} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {step === 1 ? 'Set Safety PIN' : 'Confirm Safety PIN'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {step === 1 
                ? 'Enter a 4-digit PIN to verify your identity when you arrive safely.' 
                : 'Re-enter your 4-digit PIN to confirm.'}
            </Text>

            {/* PIN Input */}
            <View style={styles.otpContainer}>
              {currentOtpArray.map((digit, index) => (
                <TextInput
                  key={index}
                  style={[
                    styles.otpInput,
                    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                    digit && { borderColor: colors.accent, backgroundColor: 'rgba(0, 212, 170, 0.05)' }
                  ]}
                  value={digit}
                  onChangeText={(text) => handleChange(text, index, step === 2)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  secureTextEntry
                  ref={(ref) => inputs.current[index] = ref}
                />
              ))}
            </View>

            {/* Next/Save Button */}
            <TouchableOpacity
              onPress={handleNext}
              activeOpacity={0.8}
              style={styles.saveButton}
            >
              <LinearGradient
                colors={[colors.accent, colors.accentDark || colors.accent]}
                style={styles.saveGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.saveText, { color: colors.textInverse }]}>{step === 1 ? 'Next' : 'Save PIN'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  header: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 212, 170, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.2)',
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.md,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginBottom: 50,
  },
  otpInput: {
    width: 60,
    height: 70,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    fontSize: FONTS.xxl,
    fontWeight: FONTS.bold,
    textAlign: 'center',
  },
  saveButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    width: '100%',
    ...SHADOWS.md,
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  saveText: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
  },
});

export default SafeJourneyPINScreen;
