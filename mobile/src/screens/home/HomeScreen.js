// ============================================
// Sahulat 911 - Home Screen (Dashboard)
// Header bar + Large SOS + Quick Actions
// Matches design file #1
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { getUserIncidents } from '../../services/incidentService';
import { getInitials, getStatusColor, getStatusLabel, formatTimestamp } from '../../utils/helpers';
import SOSButton from '../../components/buttons/SOSButton';
import NetworkBanner from '../../components/common/NetworkBanner';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_SIZE = (width - 40 - CARD_GAP) / 2; // 2 columns with padding

const QuickActionCard = ({ icon, label, subtitle, onPress, colors, fonts, spacing, radius, shadows, isDark }) => (
  <TouchableOpacity
    style={[
      styles.quickActionCard,
      {
        width: CARD_SIZE,
        height: CARD_SIZE,
        backgroundColor: isDark
          ? 'rgba(30, 25, 25, 0.6)'
          : 'rgba(255, 255, 255, 0.85)',
        borderColor: isDark
          ? 'rgba(255, 255, 255, 0.06)'
          : 'rgba(0, 0, 0, 0.06)',
        borderRadius: radius.lg,
        padding: spacing.lg,
        ...shadows.sm,
      },
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View
      style={[
        styles.quickActionIcon,
        {
          backgroundColor: isDark
            ? 'rgba(255, 45, 85, 0.12)'
            : 'rgba(255, 45, 85, 0.08)',
          borderRadius: radius.md,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={24} color={colors.accent} />
    </View>
    <Text
      style={{
        color: colors.text,
        fontSize: fonts.md,
        fontWeight: fonts.semibold,
        marginTop: spacing.md,
      }}
      numberOfLines={2}
    >
      {label}
    </Text>
    <Text
      style={{
        color: colors.textMuted,
        fontSize: fonts.xs,
        marginTop: 4,
      }}
      numberOfLines={2}
    >
      {subtitle}
    </Text>
  </TouchableOpacity>
);

const HomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, fonts, spacing, radius, shadows, gradients } = useTheme();
  const { user } = useAuth();
  const { isOnline } = useApp();
  const [recentIncident, setRecentIncident] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);

  const loadRecentIncident = useCallback(async () => {
    try {
      if (user?.phoneNumber) {
        const result = await getUserIncidents(user.phoneNumber);
        if (result.data?.length > 0) {
          setRecentIncident(result.data[0]);
        }
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    loadRecentIncident();

    const checkLocationStatus = async () => {
      try {
        const enabled = await Location.hasServicesEnabledAsync();
        const { status } = await Location.getForegroundPermissionsAsync();
        setLocationEnabled(enabled && status === 'granted');
      } catch {
        setLocationEnabled(false);
      }
    };
    
    // Check immediately
    checkLocationStatus();
    
    // Poll every 2 seconds for live status updates
    const locInterval = setInterval(checkLocationStatus, 2000);
    
    return () => clearInterval(locInterval);
  }, [loadRecentIncident]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecentIncident();
    setRefreshing(false);
  };

  const handleSOS = () => {
    navigation.navigate('SOS');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <NetworkBanner />

      {/* Header bar */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.logoContainer}>
            <View style={styles.logoDot} />
            <Text
              style={{
                color: colors.text,
                fontSize: fonts.lg,
                fontWeight: fonts.bold,
                letterSpacing: 0.5,
                marginLeft: 8,
              }}
            >
              Sahulat 911
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={[styles.headerIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
          onPress={() => navigation.navigate('Settings')}
        >
          <MaterialCommunityIcons name="cog-outline" size={26} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 120 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        {/* Top Gradient Overlay */}
        <LinearGradient
          colors={['rgba(255, 45, 85, 0.25)', 'rgba(255, 45, 85, 0.05)', 'transparent']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 450, zIndex: 0 }}
          pointerEvents="none"
        />

        {/* SOS Section — Large, centered with radial glow */}
        <View style={styles.sosSection}>
          {/* Radial glow background */}
          <View style={styles.glowContainer}>
            <View style={[styles.glowRing, styles.glowRingOuter]} />
            <View style={[styles.glowRing, styles.glowRingMiddle]} />
            <View style={[styles.glowRing, styles.glowRingInner]} />
          </View>

          <View style={styles.sosWrapper}>
            <SOSButton onPress={handleSOS} size={140} />
          </View>

          <Text
            style={{
              color: colors.text,
              fontSize: fonts.xl,
              fontWeight: fonts.bold,
              marginTop: spacing.lg,
              textAlign: 'center',
            }}
          >
            Emergency Dispatch
          </Text>

          <Text
            style={[
              styles.sosInstruction,
              {
                color: colors.textSecondary,
                fontSize: fonts.md,
                marginTop: spacing.sm,
                paddingHorizontal: spacing.xxxl,
              },
            ]}
          >
            Press and hold the button above in case of extreme emergency to instantly dispatch immediate assistance to your registered location.
          </Text>

          {/* System & Location Status Bars */}
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, paddingHorizontal: spacing.xl, justifyContent: 'center' }}>
            {/* System Online / Offline bar */}
            <View style={[styles.statusBar, { backgroundColor: isOnline ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 59, 48, 0.12)', borderColor: isOnline ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 59, 48, 0.25)' }]}>
              {isOnline ? (
                <>
                  <View style={[styles.statusDot, { backgroundColor: '#22C55E' }]} />
                  <Text style={[styles.statusText, { color: '#22C55E' }]}>System Online</Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons name="wifi-off" size={14} color="#FF3B30" style={{ marginRight: 6 }} />
                  <Text style={[styles.statusText, { color: '#FF3B30' }]}>System Offline</Text>
                </>
              )}
            </View>

            {/* Location bar */}
            <View style={[styles.statusBar, { backgroundColor: locationEnabled ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 59, 48, 0.12)', borderColor: locationEnabled ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 59, 48, 0.25)' }]}>
              {locationEnabled ? (
                <>
                  <MaterialCommunityIcons name="map-marker" size={14} color="#22C55E" style={{ marginRight: 6 }} />
                  <Text style={[styles.statusText, { color: '#22C55E' }]}>Location ON</Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons name="map-marker-off" size={14} color="#FF3B30" style={{ marginRight: 6 }} />
                  <Text style={[styles.statusText, { color: '#FF3B30' }]}>Location OFF</Text>
                </>
              )}
            </View>
          </View>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(0, 0, 0, 0.06)',
              marginVertical: spacing.xxl,
              marginHorizontal: spacing.xl,
            },
          ]}
        />

        {/* Quick Actions - 2x2 Grid */}
        <View style={{ marginBottom: spacing.xxl, paddingHorizontal: spacing.xl }}>
          <Text
            style={{
              color: colors.text,
              fontSize: fonts.xl,
              fontWeight: fonts.bold,
              marginBottom: spacing.lg,
            }}
          >
            Quick Actions
          </Text>

          <View style={styles.quickActionsGrid}>
            <QuickActionCard
              icon="file-document-outline"
              label="My Reports"
              subtitle="Track active submissions"
              onPress={() => {
                const parent = navigation.getParent();
                if (parent) parent.navigate('Reports');
              }}
              colors={colors}
              fonts={fonts}
              spacing={spacing}
              radius={radius}
              shadows={shadows}
              isDark={isDark}
            />

            <QuickActionCard
              icon="shield-account"
              label="Safe Journey"
              subtitle="Women's safety timer"
              onPress={() => navigation.navigate('SafeJourney')}
              colors={colors}
              fonts={fonts}
              spacing={spacing}
              radius={radius}
              shadows={shadows}
              isDark={isDark}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.quickActionCard,
              {
                width: '100%',
                height: CARD_SIZE,
                backgroundColor: isDark
                  ? 'rgba(30, 25, 25, 0.6)'
                  : 'rgba(255, 255, 255, 0.85)',
                borderColor: isDark
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(0, 0, 0, 0.06)',
                borderRadius: radius.lg,
                padding: spacing.lg,
                marginTop: CARD_GAP,
                ...shadows.sm,
              },
            ]}
            onPress={() => navigation.navigate('Category', { category: 'POLICE' })}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.quickActionIcon,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 45, 85, 0.12)'
                    : 'rgba(255, 45, 85, 0.08)',
                  borderRadius: radius.md,
                },
              ]}
            >
              <MaterialCommunityIcons name="alert-circle-outline" size={24} color={colors.accent} />
            </View>
            <Text
              style={{
                color: colors.text,
                fontSize: fonts.md,
                fontWeight: fonts.semibold,
                marginTop: spacing.md,
              }}
              numberOfLines={2}
            >
              Report Emergency
            </Text>
            <Text
              style={{
                color: colors.textMuted,
                fontSize: fonts.xs,
                marginTop: 4,
              }}
              numberOfLines={2}
            >
              Select category for specific response
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Report */}
        {recentIncident && (
          <View style={{ marginBottom: spacing.xxl, paddingHorizontal: spacing.xl }}>
            <Text
              style={{
                color: colors.text,
                fontSize: fonts.lg,
                fontWeight: fonts.bold,
                marginBottom: spacing.md,
              }}
            >
              Latest Report
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Confirmation', { incident: recentIncident })}
              activeOpacity={0.8}
              style={[
                styles.recentCard,
                {
                  backgroundColor: isDark
                    ? 'rgba(30, 25, 25, 0.6)'
                    : 'rgba(255, 255, 255, 0.85)',
                  borderColor: isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(0, 0, 0, 0.06)',
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                },
              ]}
            >
              <View style={styles.recentHeader}>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: fonts.md,
                    fontWeight: fonts.semibold,
                  }}
                >
                  {recentIncident.id}
                </Text>
                <View
                  style={[
                    styles.recentStatusBadge,
                    {
                      backgroundColor: `${getStatusColor(recentIncident.status)}20`,
                      paddingHorizontal: spacing.sm,
                      borderRadius: radius.sm,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: getStatusColor(recentIncident.status),
                      fontSize: fonts.xs,
                      fontWeight: fonts.bold,
                    }}
                  >
                    {getStatusLabel(recentIncident.status)}
                  </Text>
                </View>
              </View>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: fonts.sm,
                  marginTop: spacing.xs,
                }}
                numberOfLines={1}
              >
                📍 {recentIncident.location}
              </Text>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: fonts.xs,
                  marginTop: spacing.xs,
                }}
              >
                {formatTimestamp(recentIncident.timestamp)}
              </Text>
            </TouchableOpacity>
          </View>
        )}


      </ScrollView>


    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  sosSection: {
    alignItems: 'center',
    paddingTop: 10,
    position: 'relative',
  },
  glowContainer: {
    position: 'absolute',
    top: -40,
    alignItems: 'center',
    justifyContent: 'center',
    width: width,
    height: 420,
  },
  glowRing: {
    position: 'absolute',
    borderRadius: 9999,
  },
  glowRingOuter: {
    width: 380,
    height: 380,
    backgroundColor: 'rgba(255, 50, 50, 0.04)',
  },
  glowRingMiddle: {
    width: 280,
    height: 280,
    backgroundColor: 'rgba(255, 50, 50, 0.07)',
  },
  glowRingInner: {
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255, 50, 50, 0.10)',
  },
  sosWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 300,
    zIndex: 2,
  },
  sosInstruction: {
    textAlign: 'center',
    lineHeight: 22,
  },
  // System Online & Ready bar
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  statusText: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  // Square grid layout
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    borderWidth: 1,
    justifyContent: 'flex-start',
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentCard: {
    borderWidth: 1,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentStatusBadge: {
    paddingVertical: 3,
  },

});

export default HomeScreen;
