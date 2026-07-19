// ============================================
// Sahulat 911 - Header Bar Component
// Reusable header: back arrow + title + right action
// ============================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

const HeaderBar = ({
  title = 'Sahulat 911',
  onBack,
  rightLabel,
  rightIcon,
  onRight,
  showBack = true,
  titleStyle,
}) => {
  const { colors, fonts, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          paddingHorizontal: spacing.xl,
          paddingBottom: spacing.md,
        },
      ]}
    >
      {/* Left: Back button */}
      {showBack ? (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.textRose || colors.textSecondary}
          />
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}

      {/* Center: Title */}
      <Text
        style={[
          styles.title,
          {
            color: colors.text,
            fontSize: fonts.lg,
            fontWeight: fonts.bold,
          },
          titleStyle,
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>

      {/* Right: Action */}
      {rightLabel || rightIcon ? (
        <TouchableOpacity
          style={styles.rightAction}
          onPress={onRight}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {rightIcon && (
            <MaterialCommunityIcons
              name={rightIcon}
              size={20}
              color={colors.textRose || colors.textSecondary}
            />
          )}
          {rightLabel && (
            <Text
              style={{
                color: colors.textRose || colors.textSecondary,
                fontSize: fonts.sm,
                fontWeight: fonts.medium,
                marginLeft: rightIcon ? 4 : 0,
              }}
            >
              {rightLabel}
            </Text>
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 36,
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  rightAction: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 36,
    justifyContent: 'flex-end',
  },
  placeholder: {
    width: 36,
  },
});

export default React.memo(HeaderBar);
