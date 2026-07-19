// ============================================
// Sahulat 911 - Incident Card Component
// History list item with status badge
// ============================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import {
  getStatusColor,
  getStatusLabel,
  getStatusIcon,
  getCategoryIcon,
  getCategoryColor,
  getSeverityColor,
  getSeverityLabel,
  formatTimestamp,
} from '../../utils/helpers';

const IncidentCard = ({ incident, onPress }) => {
  const { colors, fonts, spacing, radius, shadows, isDark } = useTheme();
  const statusColor = getStatusColor(incident.status);
  const categoryColor = getCategoryColor(incident.type);
  const categoryIcon = getCategoryIcon(incident.type);
  const severityColor = getSeverityColor(incident.severity);

  return (
    <TouchableOpacity
      onPress={() => onPress?.(incident)}
      activeOpacity={0.7}
      style={{ flexDirection: 'row', backgroundColor: colors.surfaceGlassLight, borderRadius: radius.lg, marginBottom: spacing.md, overflow: 'hidden', borderWidth: 1, borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.05)', ...shadows.sm }}
    >
      {/* Left color strip */}
      <View style={{ width: 4, backgroundColor: statusColor }} />

      <View style={{ flex: 1, padding: spacing.lg }}>
        {/* Top row: icon + type + time */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, backgroundColor: `${categoryColor}20` }}>
            <MaterialCommunityIcons name={categoryIcon} size={20} color={categoryColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold }}>{incident.type?.replace('_', ' ')}</Text>
            <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.regular, marginTop: 1 }}>{incident.id}</Text>
          </View>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.xs, fontWeight: fonts.medium }}>{formatTimestamp(incident.timestamp)}</Text>
        </View>

        {/* Location */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, paddingLeft: 2 }}>
          <MaterialCommunityIcons name="map-marker" size={14} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginLeft: spacing.xs, flex: 1 }} numberOfLines={1}>
            {incident.location || 'Location not available'}
          </Text>
        </View>

        {/* Bottom row: severity + status */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm, backgroundColor: `${severityColor}20` }}>
            <Text style={{ fontSize: fonts.xs, fontWeight: fonts.semibold, color: severityColor }}>
              {getSeverityLabel(incident.severity)}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm, gap: 4, backgroundColor: `${statusColor}20` }}>
            <MaterialCommunityIcons
              name={getStatusIcon(incident.status)}
              size={14}
              color={statusColor}
            />
            <Text style={{ fontSize: fonts.xs, fontWeight: fonts.semibold, color: statusColor }}>
              {getStatusLabel(incident.status)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(IncidentCard);
