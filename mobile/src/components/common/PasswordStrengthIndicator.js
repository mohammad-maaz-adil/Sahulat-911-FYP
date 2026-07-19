// ============================================
// Sahulat 911 - Password Strength Indicator
// Visual strength meter: None → Weak → Medium → Strong
// ============================================

import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const getPasswordStrength = (password) => {
  if (!password || password.length === 0) {
    return { level: 0, label: 'None', color: '#7A6565' };
  }

  let score = 0;

  // Length checks
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;

  // Character type checks
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return { level: 1, label: 'Weak', color: '#EF4444' };
  } else if (score <= 4) {
    return { level: 2, label: 'Medium', color: '#F39C12' };
  } else {
    return { level: 3, label: 'Strong', color: '#2ECC71' };
  }
};

const PasswordStrengthIndicator = ({ password = '' }) => {
  const { colors, fonts, spacing } = useTheme();

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  return (
    <View style={styles.container}>
      {/* Strength bars */}
      <View style={styles.barsRow}>
        {[1, 2, 3].map((level) => (
          <View
            key={level}
            style={[
              styles.bar,
              {
                backgroundColor:
                  strength.level >= level
                    ? strength.color
                    : colors.border,
              },
            ]}
          />
        ))}
      </View>

      {/* Label */}
      <Text
        style={[
          styles.label,
          {
            color: strength.level > 0 ? strength.color : colors.textMuted,
            fontSize: fonts.xs,
            fontWeight: fonts.medium,
          },
        ]}
      >
        Strength: {strength.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -4,
    marginBottom: 8,
    gap: 8,
  },
  barsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  bar: {
    width: 24,
    height: 3,
    borderRadius: 2,
  },
  label: {
    letterSpacing: 0.3,
  },
});

export default React.memo(PasswordStrengthIndicator);
