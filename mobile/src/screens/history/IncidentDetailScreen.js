// ============================================
// Sahulat 911 - Incident Detail Screen
// View details of a specific incident
// Uses dynamic theme (useTheme hook)
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { getStatusColor, getStatusIcon, getSeverityColor, getCategoryColor, formatTimestamp } from '../../utils/helpers';

const IncidentDetailScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts, spacing, radius, shadows, gradients, isDark } = useTheme();
  const { incident } = route.params;

  if (!incident) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }]}>
        <Text style={{ color: colors.error, fontSize: fonts.lg, marginBottom: spacing.md }}>Incident details not found.</Text>
        <TouchableOpacity
          style={{ padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md }}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: colors.text }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusColor = getStatusColor(incident.status);
  const statusIcon = getStatusIcon(incident.status);
  const severityColor = getSeverityColor(incident.severity);
  const categoryColor = getCategoryColor(incident.type);
  const isResolved = incident.status === 'RESOLVED';

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <TouchableOpacity
          style={[
            styles.backButton,
            {
              backgroundColor: isDark ? 'rgba(30, 25, 25, 0.6)' : 'rgba(240, 230, 230, 0.6)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
            },
          ]}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>Incident Details</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.xl }]} showsVerticalScrollIndicator={false}>
        
        {/* Status Hero Card */}
        <LinearGradient
          colors={isResolved ? gradients.success : [colors.surface, colors.surface]}
          style={[
            styles.heroCard,
            {
              borderRadius: radius.lg,
              padding: spacing.xl,
              marginBottom: spacing.xxl,
              ...shadows.md,
            },
            !isResolved && { borderColor: statusColor, borderWidth: 1 },
          ]}
        >
          <View style={styles.heroTop}>
            <View style={[styles.statusIconContainer, { backgroundColor: isResolved ? 'rgba(255,255,255,0.2)' : `${statusColor}20` }]}>
              <MaterialCommunityIcons name={statusIcon} size={32} color={isResolved ? '#FFFFFF' : statusColor} />
            </View>
            <View style={styles.heroStatusText}>
              <Text style={[styles.statusLabel, { color: isResolved ? 'rgba(255,255,255,0.8)' : colors.textSecondary, fontSize: fonts.sm }]}>Current Status</Text>
              <Text style={[styles.statusValue, { fontSize: fonts.xl, fontWeight: fonts.extrabold, color: isResolved ? '#FFFFFF' : statusColor }]}>
                {incident.status.replace(/_/g, ' ')}
              </Text>
            </View>
          </View>
          
          <View style={[styles.heroDivider, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)', marginVertical: spacing.lg }]} />
          
          <View style={styles.heroBottom}>
            <View style={styles.heroMetaItem}>
              <MaterialCommunityIcons name="identifier" size={16} color={isResolved ? 'rgba(255,255,255,0.8)' : colors.textSecondary} />
              <Text style={[styles.heroMetaText, { color: isResolved ? 'rgba(255,255,255,0.9)' : colors.textSecondary, fontSize: fonts.sm }]}>{incident.id}</Text>
            </View>
            <View style={styles.heroMetaItem}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={isResolved ? 'rgba(255,255,255,0.8)' : colors.textSecondary} />
              <Text style={[styles.heroMetaText, { color: isResolved ? 'rgba(255,255,255,0.9)' : colors.textSecondary, fontSize: fonts.sm }]}>{formatTimestamp(incident.timestamp)}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Details Section */}
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.md }]}>Information</Text>
        <View style={[styles.detailsCard, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border, marginBottom: spacing.xxl }]}>
          
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${categoryColor}15` }]}>
              <MaterialCommunityIcons name="shield-alert" size={20} color={categoryColor} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary, fontSize: fonts.sm }]}>Type</Text>
              <Text style={[styles.detailValue, { color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }]}>{incident.type.replace('_', ' ')}</Text>
            </View>
          </View>
          
          <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${severityColor}15` }]}>
              <MaterialCommunityIcons name="alert" size={20} color={severityColor} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary, fontSize: fonts.sm }]}>Severity</Text>
              <Text style={[styles.detailValue, { color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }]}>{incident.severity}</Text>
            </View>
          </View>
          
          <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${colors.accent}15` }]}>
              <MaterialCommunityIcons name="map-marker" size={20} color={colors.accent} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary, fontSize: fonts.sm }]}>Location</Text>
              <Text style={[styles.detailValue, { color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }]}>{incident.location}</Text>
            </View>
          </View>

        </View>

        {/* Description Section */}
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.md }]}>Description</Text>
        <View style={[styles.descriptionCard, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border, padding: spacing.lg, marginBottom: spacing.xxl }]}>
          <Text style={{ color: colors.text, fontSize: fonts.md, lineHeight: 24 }}>{incident.description || 'No description provided.'}</Text>
        </View>

        {/* Reporter Section */}
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: spacing.md }]}>Reporter</Text>
        <View style={[styles.detailsCard, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border, marginBottom: spacing.xxl }]}>
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)' }]}>
              <MaterialCommunityIcons name="account" size={20} color={colors.textSecondary} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary, fontSize: fonts.sm }]}>Name</Text>
              <Text style={[styles.detailValue, { color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }]}>{incident.reporterName || 'Unknown'}</Text>
            </View>
          </View>
          
          <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)' }]}>
              <MaterialCommunityIcons name="phone" size={20} color={colors.textSecondary} />
            </View>
            <View style={styles.detailTextContainer}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary, fontSize: fonts.sm }]}>Phone</Text>
              <Text style={[styles.detailValue, { color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }]}>{incident.reporterPhone || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Map Placeholder */}
        <View style={[styles.mapContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border, marginBottom: spacing.xxl }]}>
          <MaterialCommunityIcons name="map" size={48} color={colors.textMuted} />
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, fontWeight: fonts.medium, marginTop: spacing.sm }}>Map View</Text>
          <Text style={{ color: colors.textMuted, fontSize: fonts.xs, marginTop: 4 }}>
            {incident.coordinates[0]?.toFixed(4)}, {incident.coordinates[1]?.toFixed(4)}
          </Text>
        </View>

        <View style={{ height: 40 }} />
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
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 40,
  },
  heroCard: {},
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  heroStatusText: {
    flex: 1,
  },
  statusLabel: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statusValue: {},
  heroDivider: {
    height: 1,
  },
  heroBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    fontWeight: '500',
  },
  sectionTitle: {},
  detailsCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    marginBottom: 2,
  },
  detailValue: {},
  detailDivider: {
    height: 1,
    marginLeft: 56,
  },
  descriptionCard: {
    borderWidth: 1,
  },
  mapContainer: {
    height: 200,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default IncidentDetailScreen;
