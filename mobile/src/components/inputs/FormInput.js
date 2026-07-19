// ============================================
// Sahulat 911 - Styled Form Input
// With icon, red underline focus, validation state
// Matches design: underline-style inputs inside cards
// ============================================

import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const FormInput = ({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  maxLength,
  multiline = false,
  editable = true,
  variant = 'default', // 'default' | 'underline'
  rightIcon,
  onRightIconPress,
}) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isUnderline = variant === 'underline';

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.inputFocusBorder
      : isUnderline
        ? colors.border
        : colors.inputBorder;

  const containerStyle = isUnderline
    ? {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1.5,
      borderBottomColor: borderColor,
      paddingVertical: spacing.sm,
      paddingHorizontal: 0,
      minHeight: 48,
      backgroundColor: 'transparent',
    }
    : {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.inputBackground,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor,
      paddingHorizontal: spacing.md,
      minHeight: 52,
    };

  return (
    <View style={{ marginBottom: spacing.lg }}>
      {label && (
        <Text
          style={{
            color: isFocused ? colors.accent : colors.textRose || colors.textSecondary,
            fontSize: fonts.sm,
            fontWeight: fonts.medium,
            marginBottom: spacing.sm,
            letterSpacing: 0.3,
          }}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          containerStyle,
          !editable && { opacity: 0.6 },
        ]}
      >
        {icon && (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={isFocused ? colors.accent : colors.textMuted}
            style={{ marginRight: spacing.sm }}
          />
        )}

        <TextInput
          style={[
            {
              flex: 1,
              color: colors.text,
              fontSize: fonts.md,
              fontWeight: fonts.regular,
              paddingVertical: isUnderline ? spacing.xs : spacing.md,
            },
            multiline && { minHeight: 80, textAlignVertical: 'top' },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          multiline={multiline}
          editable={editable}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={{ padding: spacing.xs, marginLeft: spacing.xs }}
          >
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}

        {rightIcon && !secureTextEntry && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={{ padding: spacing.xs, marginLeft: spacing.xs }}
            disabled={!onRightIconPress}
          >
            <MaterialCommunityIcons
              name={rightIcon}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs, gap: 4 }}>
          <MaterialCommunityIcons name="alert-circle" size={14} color={colors.error} />
          <Text style={{ color: colors.error, fontSize: fonts.xs, fontWeight: fonts.medium }}>{error}</Text>
        </View>
      )}
    </View>
  );
};

export default FormInput;
