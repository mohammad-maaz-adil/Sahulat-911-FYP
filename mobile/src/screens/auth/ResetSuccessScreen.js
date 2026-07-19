// ============================================
// Sahulat 911 - Reset Success Screen
// Password successfully reset
// ============================================

import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  BackHandler,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';

const ResetSuccessScreen = ({ navigation }) => {
  const { colors, gradients } = useTheme();

  useEffect(() => {
    // Disable hardware back button
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);

    // Auto navigate to login after 5 seconds
    const timer = setTimeout(() => {
      navigation.navigate('Login');
    }, 5000);

    return () => {
      backHandler.remove();
      clearTimeout(timer);
    };
  }, [navigation]);

  return (
    <LinearGradient colors={gradients.hero} style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.iconCircle, { ...SHADOWS.glow(colors.success) }]}>
          <MaterialCommunityIcons name="check-decagram" size={64} color={colors.success} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Password Reset</Text>
        <Text style={[styles.titleHighlight, { color: colors.success }]}>Successful</Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your password has been successfully updated. You can now use your new password to sign in.
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.8}
          style={styles.loginButton}
        >
          <LinearGradient
            colors={[colors.accent, colors.accentDark || colors.accent]}
            style={styles.loginGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[styles.loginText, { color: colors.textInverse }]}>Back to Sign In</Text>
            <MaterialCommunityIcons name="arrow-right" size={22} color={colors.textInverse} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  content: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(16, 185, 129, 0.15)', // Success with opacity
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  title: {
    fontSize: FONTS.hero,
    fontWeight: FONTS.bold,
    textAlign: 'center',
    marginBottom: 4,
  },
  titleHighlight: {
    fontSize: FONTS.hero,
    fontWeight: FONTS.extrabold,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: FONTS.md,
    fontWeight: FONTS.regular,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xxxl,
    paddingHorizontal: SPACING.md,
  },
  loginButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    width: '100%',
    ...SHADOWS.md,
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: SPACING.sm,
  },
  loginText: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    letterSpacing: 0.5,
  },
});

export default ResetSuccessScreen;
