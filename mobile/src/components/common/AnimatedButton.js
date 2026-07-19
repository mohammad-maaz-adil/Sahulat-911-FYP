// ============================================
// Sahulat 911 - Animated Button Component
// Reusable button with scale-down press animation
// ============================================

import React from 'react';
import { StyleSheet, Pressable, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const AnimatedButton = ({
  onPress,
  children,
  style,
  disabled = false,
  hapticFeedback = true,
  scaleTo = 0.95,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(scaleTo, { damping: 15, stiffness: 200 });
    if (hapticFeedback && !disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[styles.button, animatedStyle, style, disabled && styles.disabled]}
    >
      {children}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    // Default styles can be overridden by the 'style' prop
    overflow: 'hidden',
  },
  disabled: {
    opacity: 0.6,
  },
});

export default React.memo(AnimatedButton);
