// ============================================
// Sahulat 911 - Incident Location Screen
// Step 6 of 7
// Uses real GPS + manual search
// ============================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { getCurrentLocation, DEFAULT_LOCATION } from '../../utils/location';
import GlassCard from '../../components/common/GlassCard';

const LocationScreen = ({ navigation, route }) => {
  const { service } = route.params || {};
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingGPS, setLoadingGPS] = useState(false);

  const [locationDetails, setLocationDetails] = useState({
    title: 'Tap "Use GPS" to detect',
    description: 'Or enter an address manually',
    lat: DEFAULT_LOCATION.latitude.toFixed(4) + '° N',
    lng: DEFAULT_LOCATION.longitude.toFixed(4) + '° E',
    rawLat: DEFAULT_LOCATION.latitude,
    rawLng: DEFAULT_LOCATION.longitude,
  });

  const rotation = useSharedValue(0);

  useEffect(() => {
    if (loadingGPS) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 1500, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      rotation.value = 0;
    }
  }, [loadingGPS]);

  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  // Auto-fetch GPS on mount
  useEffect(() => {
    fetchGPS();
  }, []);

  const fetchGPS = async () => {
    setLoadingGPS(true);
    try {
      const loc = await getCurrentLocation();
      if (loc) {
        setLocationDetails({
          title: loc.address || 'Current Location',
          description: `${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}`,
          lat: loc.latitude.toFixed(4) + '° N',
          lng: loc.longitude.toFixed(4) + '° E',
          rawLat: loc.latitude,
          rawLng: loc.longitude,
        });
      }
    } catch (error) {
      console.warn('GPS fetch failed:', error);
    } finally {
      setLoadingGPS(false);
    }
  };

  const handleConfirm = () => {
    navigation.navigate('Confirmation', { 
      service, 
      nature: route.params?.nature,
      severity: route.params?.severity,
      location: {
        title: locationDetails.title,
        lat: locationDetails.rawLat,
        lng: locationDetails.rawLng,
      }
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.primary, fontSize: fonts.xl, fontWeight: fonts.bold }]}>
          Sahulat 911
        </Text>
        <TouchableOpacity style={styles.iconButton}>
          <MaterialCommunityIcons name="cog-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>



      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl, alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontSize: 36, fontWeight: fonts.extrabold, marginBottom: spacing.xs, textAlign: 'center' }}>
            Incident{'\n'}Location
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: fonts.md, textAlign: 'center', paddingHorizontal: spacing.md }}>
            Pinpoint the exact location of the emergency.
          </Text>
        </View>

        {/* Location Card */}
        <View style={{ marginHorizontal: spacing.lg, marginTop: spacing.xl }}>


          {/* GPS Button */}
          <TouchableOpacity 
            style={[styles.gpsButton, { backgroundColor: 'rgba(255, 59, 48, 0.15)', borderRadius: radius.full, borderColor: 'rgba(255, 59, 48, 0.3)', borderWidth: 1, alignSelf: 'center', marginTop: spacing.md }]}
            onPress={fetchGPS}
            disabled={loadingGPS}
          >
            <Animated.View style={loadingGPS ? animatedIconStyle : {}}>
              <MaterialCommunityIcons 
                name={loadingGPS ? "radar" : "crosshairs-gps"} 
                size={16} 
                color={colors.primary} 
                style={loadingGPS ? { marginRight: spacing.sm } : {}}
              />
            </Animated.View>
            <Text style={{ color: colors.primary, fontSize: fonts.sm, fontWeight: fonts.bold, marginLeft: spacing.sm }}>
              {loadingGPS ? 'Scanning satellites...' : 'Use current GPS (High accuracy)'}
            </Text>
          </TouchableOpacity>

          {/* Selected Location Card */}
          <View style={{ marginTop: spacing.lg }}>
            <GlassCard intensity={40} style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }}>
              <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: spacing.xs }}>
                SELECTED LOCATION
              </Text>
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: fonts.bold, marginBottom: 4 }}>
                {locationDetails.title}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: fonts.md, lineHeight: 22, marginBottom: spacing.md }}>
                {locationDetails.description}
              </Text>

              <View style={[styles.divider, { backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: spacing.md }]} />

              <View style={styles.latLngRow}>
                <View style={styles.latLngCol}>
                  <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.semibold, marginBottom: 2 }}>Latitude</Text>
                  <Text style={{ color: colors.text, fontSize: fonts.sm, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{locationDetails.lat}</Text>
                </View>
                <View style={[styles.verticalDivider, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
                <View style={styles.latLngCol}>
                  <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.semibold, marginBottom: 2 }}>Longitude</Text>
                  <Text style={{ color: colors.text, fontSize: fonts.sm, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{locationDetails.lng}</Text>
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.confirmButton, { backgroundColor: '#FF2D20', borderRadius: radius.md, marginTop: spacing.lg }]}
                onPress={handleConfirm}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="check-circle-outline" size={20} color="#FFF" />
                <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold, marginLeft: 8 }}>
                  Confirm Location
                </Text>
              </TouchableOpacity>
            </GlassCard>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: {},
  iconButton: { padding: 8 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressBarBg: { height: 4, borderRadius: 2 },
  progressBarFill: { height: '100%', borderRadius: 2 },
  searchBar: { flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 12 },
  searchInput: { flex: 1, marginLeft: 8, height: '100%' },
  gpsButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16 },
  divider: { height: 1, width: '100%' },
  latLngRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  latLngCol: { flex: 1 },
  verticalDivider: { width: 1, height: 30, marginHorizontal: 16 },
  confirmButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
});

export default LocationScreen;
