import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AnimatedReanimated, { FadeInDown } from 'react-native-reanimated';

const SOSDetailsScreen = ({ navigation, route }) => {
  const { incident } = route.params || {};
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  
  // Hide the bottom tab bar when we're on the SOS Details view
  React.useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      navigation.getParent()?.setOptions({ tabBarStyle: undefined });
    };
  }, [navigation]);

  const [timeLeft, setTimeLeft] = useState(15);
  
  const progressAnim = useRef(new Animated.Value(100)).current;
  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);

  // Auto-dismiss countdown
  useEffect(() => {
    // Start progress bar animation
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 15000,
      useNativeDriver: true,
    }).start();

    // Start text countdown
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Auto-dismiss after 15 seconds
    timeoutRef.current = setTimeout(() => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'HomeMain' }],
        })
      );
    }, 15000);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const navigateToTracker = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    navigation.replace('Confirmation', {
      incident,
      isSOS: true,
    });
  };

  const navigateHome = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'HomeMain' }],
      })
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
      
      {/* SUCCESS BANNER */}
      <AnimatedReanimated.View 
        entering={FadeInDown.springify().damping(15)}
        style={{ backgroundColor: '#34C759', paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl, alignItems: 'center', justifyContent: 'center' }}
      >
        <MaterialCommunityIcons name="check-decagram" size={64} color="#FFF" />
        <Text style={{ color: '#FFF', fontSize: 28, fontWeight: '900', letterSpacing: 1, marginTop: spacing.md, textAlign: 'center' }}>
          SOS DISPATCHED
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: fonts.md, marginTop: spacing.sm, textAlign: 'center' }}>
          Emergency responders have received your exact coordinates. Help is on the way.
        </Text>
      </AnimatedReanimated.View>

      {/* Spacer to center footer area */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl }}>
        <MaterialCommunityIcons name="shield-check" size={48} color="rgba(255,255,255,0.15)" />
        <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: fonts.md, marginTop: spacing.md, textAlign: 'center', lineHeight: 22 }}>
          Your SOS has been dispatched successfully.{'\n'}Stay calm — help is on the way.
        </Text>
      </View>

      {/* FOOTER ACTIONS */}
      <View style={{ paddingHorizontal: spacing.xl, paddingBottom: insets.bottom + spacing.xl }}>
        <TouchableOpacity
          style={[styles.btnPrimary, { backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: spacing.md }]}
          onPress={navigateToTracker}
        >
          <MaterialCommunityIcons name="radar" size={20} color="#FFF" style={{ marginRight: spacing.sm }} />
          <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>Open Live Tracker</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btnPrimary, { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }]}
          onPress={navigateHome}
        >
          <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>
            Dismiss to Home ({timeLeft}s)
          </Text>
        </TouchableOpacity>
        
        {/* Progress Bar */}
        <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: spacing.md, overflow: 'hidden' }}>
          <Animated.View style={{ 
            height: '100%', 
            backgroundColor: 'rgba(255,255,255,0.5)', 
            width: '100%',
            transform: [{
              scaleX: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: [0, 1]
              })
            }],
            transformOrigin: 'left'
          }} />
        </View>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  }
});

export default SOSDetailsScreen;

