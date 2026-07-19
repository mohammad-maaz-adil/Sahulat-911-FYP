import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  BackHandler,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { CommonActions } from '@react-navigation/native';

const SubmittedScreen = ({ navigation, route }) => {
  const { incident, isJourneyDelay } = route.params || {};
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();

  // Prevent back navigation to the reporting flow
  useEffect(() => {
    const onBackPress = () => true;
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, []);

  const handleTrack = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'HomeMain' }, { name: 'Confirmation', params: { incident, isSOS: true } }],
      })
    );
  };

  const handleHome = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'HomeMain' }],
      })
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: '#111', paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }} showsVerticalScrollIndicator={false}>
        <View style={styles.centerContent}>
          {/* Animated Checkmark Circle */}
        <Animated.View entering={FadeIn.duration(800)} style={styles.iconContainer}>
          <View style={styles.outerRing}>
            <View style={styles.middleRing}>
              <View style={styles.innerRing}>
                <MaterialCommunityIcons name={isJourneyDelay ? "alert" : "check"} size={32} color="#FFF" />
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={SlideInUp.delay(300).duration(600)} style={styles.textContainer}>
          <Text style={{ color: '#FF9F0A', fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: spacing.md }}>
            {isJourneyDelay ? `Emergency Alert\nTriggered` : `Request Submitted\nSuccessfully`}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, textAlign: 'center', lineHeight: 22 }}>
            {isJourneyDelay 
              ? 'Your Safe Journey alert has been flagged. Our guardian operators are assessing your situation.'
              : 'Your emergency incident has been logged and routed to the appropriate department.'}
          </Text>
        </Animated.View>

        {/* Details Card */}
        {!isJourneyDelay && (
          <Animated.View entering={FadeIn.delay(600).duration(800)} style={[styles.card, { backgroundColor: '#1A1414', borderColor: '#2A1414', borderWidth: 1, borderRadius: radius.lg, marginTop: spacing.xl }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg }}>
              <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: 'bold', letterSpacing: 2 }}>REFERENCE ID</Text>
              <Text style={{ color: '#FF9F0A', fontSize: 12, fontWeight: 'bold' }}>{incident?.id || incident?._id || `#SH-911-${new Date().getFullYear()}`}</Text>
            </View>
            
            <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
              <MaterialCommunityIcons name="shield-check" size={20} color={colors.textMuted} style={{ marginRight: 12, marginTop: 2 }} />
              <View>
                <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 2 }}>ASSIGNED DEPARTMENT</Text>
                <Text style={{ color: colors.text, fontSize: fonts.sm, fontWeight: 'bold' }}>{incident?.type || 'City First Responders'}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row' }}>
              <MaterialCommunityIcons name="clock-outline" size={20} color={colors.textMuted} style={{ marginRight: 12, marginTop: 2 }} />
              <View>
                <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 2 }}>TIMESTAMP</Text>
                <Text style={{ color: colors.text, fontSize: fonts.sm, fontWeight: 'bold' }}>{new Date().toLocaleString()}</Text>
              </View>
            </View>
          </Animated.View>
        )}
      </View>

      {/* Action Buttons */}
      <Animated.View entering={FadeIn.delay(900).duration(500)} style={{ paddingHorizontal: spacing.xl, paddingBottom: insets.bottom + 24 }}>
        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: '#D32F2F', marginBottom: 12 }]}
          onPress={handleTrack}
        >
          <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: 'bold' }}>Track Incident</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: '#222', borderColor: '#333', borderWidth: 1 }]}
          onPress={handleHome}
        >
          <Text style={{ color: '#FF9F0A', fontSize: fonts.md, fontWeight: 'bold' }}>Return Home</Text>
        </TouchableOpacity>
      </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContent: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  iconContainer: { alignItems: 'center', marginBottom: 30 },
  outerRing: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(211, 47, 47, 0.1)', alignItems: 'center', justifyContent: 'center' },
  middleRing: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(211, 47, 47, 0.3)', alignItems: 'center', justifyContent: 'center' },
  innerRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#D32F2F', alignItems: 'center', justifyContent: 'center' },
  textContainer: { alignItems: 'center' },
  card: { padding: 20 },
  btn: { paddingVertical: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});

export default SubmittedScreen;
