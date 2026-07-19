// ============================================
// Sahulat 911 - History Screen
// Active Responses and Emergency History
// Matches exact design #3 and #4
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import NetworkBanner from '../../components/common/NetworkBanner';
import { getUserIncidents } from '../../services/incidentService';
import { getSocket } from '../../services/socketService';

const HistoryScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts, spacing, radius } = useTheme();
  const { user } = useAuth();
  
  const [mainTab, setMainTab] = useState('Active'); // 'Active' | 'History'
  const [filterTab, setFilterTab] = useState('All'); // 'All' | 'Medical' | 'Police' | 'Fire'
  
  const [activeReports, setActiveReports] = useState([]);
  const [historyReports, setHistoryReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchIncidents = async () => {
    if (!user || !user.phoneNumber) {
        setLoading(false);
        return;
    }
    
    try {
      const res = await getUserIncidents(user.phoneNumber);
      if (res && res.data) {
        const active = [];
        const history = [];
        
        res.data.forEach(inc => {
          // Normalize status
          const isResolved = ['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'RESOLVED', 'CANCELLED'].includes(inc.status);
          
          const formattedInc = {
            id: inc.id || inc._id,
            type: inc.type === 'POLICE' ? 'Police Assistance' : 
                  inc.type === 'FIRE_DEPT' ? 'Fire Incident' : 
                  inc.type === 'AMBULANCE' || inc.type === 'MEDICAL' ? 'Medical Emergency' : 
                  inc.type === 'RESCUE' ? 'Rescue Operation' : 'Emergency',
            status: inc.status,
            statusColor: isResolved ? (inc.status === 'CANCELLED' ? colors.textMuted : colors.success) : colors.warning,
            icon: inc.type === 'POLICE' ? 'police-badge' : inc.type === 'FIRE_DEPT' ? 'fire' : 'ambulance',
            date: new Date(inc.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            location: inc.location || 'Location provided via GPS',
            rawType: inc.type,
            eta: inc.status === 'UNIT_ASSIGNED' || inc.status === 'UNIT_EN_ROUTE' ? 'Arriving shortly' : 
                 inc.status === 'UNIT_ARRIVED' ? 'Unit arrived at scene' :
                 isResolved ? 'Resolved' : 'Pending dispatch',
            timeline: inc.timeline || [],
            officer: inc.assignedUnit ? `Unit ${inc.assignedUnit}` : 'Pending assignment',
            originalData: inc
          };

          if (isResolved) {
            history.push(formattedInc);
          } else {
            active.push(formattedInc);
          }
        });
        
        setActiveReports(active);
        setHistoryReports(history);
      }
    } catch (err) {
      console.error('Error fetching user incidents', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
    
    // Auto-refresh when status is updated via socket
    const socket = getSocket();
    if (socket) {
      socket.on('incident_update', fetchIncidents);
      return () => {
        socket.off('incident_update', fetchIncidents);
      };
    }
  }, [user]);

  // Handle route params for notification deep linking
  useEffect(() => {
    if (route?.params?.search && !loading) {
      const searchId = route.params.search;
      
      // Look in both active and history
      const targetInc = activeReports.find(r => r.id === searchId || r.originalData?._id === searchId) 
                     || historyReports.find(r => r.id === searchId || r.originalData?._id === searchId);
      
      if (targetInc) {
        // Clear the param first so it doesn't trigger again when coming back
        navigation.setParams({ search: undefined });
        // Navigate directly to the incident
        navigation.navigate('Confirmation', { incident: targetInc.originalData, isSOS: false });
      }
    }
  }, [route?.params?.search, activeReports, historyReports, loading, navigation]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchIncidents();
  }, [user]);

  const renderActiveItem = useCallback(({ item: report }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
          <MaterialCommunityIcons name={report.icon} size={24} color={report.statusColor} />
          <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginLeft: spacing.sm, flexShrink: 1 }} numberOfLines={1}>
            {report.type}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: `${report.statusColor}20`, flexShrink: 1 }]}>
          <View style={[styles.badgeDot, { backgroundColor: report.statusColor }]} />
          <Text style={{ color: report.statusColor, fontSize: fonts.xs, fontWeight: fonts.bold }} numberOfLines={1}>
            {report.status.replace(/_/g, ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.timelineContainer}>
        {report.timeline.map((step, index) => (
          <View key={index} style={styles.timelineStep}>
            <View style={styles.timelineLine}>
              <View style={[
                styles.timelineDot,
                step.done ? { backgroundColor: colors.success } : 
                step.current ? { backgroundColor: colors.warning, borderWidth: 2, borderColor: colors.background } : 
                { backgroundColor: colors.surfaceLight, borderWidth: 1, borderColor: colors.border }
              ]}>
                {step.done && <MaterialCommunityIcons name="check" size={10} color="#FFF" />}
              </View>
              {index !== report.timeline.length - 1 && (
                <View style={[
                  styles.timelineConnector,
                  { backgroundColor: step.done ? colors.success : colors.border }
                ]} />
              )}
            </View>
            <Text style={[
              styles.timelineText,
              { color: step.done || step.current ? colors.text : colors.textMuted, flex: 1 }
            ]} numberOfLines={2}>
              {step.state.replace(/_/g, ' ')}
            </Text>
          </View>
        ))}
        <View style={styles.etaContainer}>
          <Text style={{ color: colors.textMuted, fontSize: fonts.sm }}>Status: </Text>
          <Text style={{ color: colors.warning, fontSize: fonts.md, fontWeight: fonts.bold, flexShrink: 1 }} numberOfLines={1}>{report.eta}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.actionButton, { borderColor: colors.border }]}
          onPress={() => navigation.navigate('Confirmation', { incident: report.originalData, isSOS: false })}
        >
          <Text style={{ color: colors.text, fontWeight: fonts.bold }}>View Dispatch Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), [colors, fonts, radius, spacing, navigation]);

  const renderHistoryItem = useCallback(({ item: report }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}
      onPress={() => navigation.navigate('Confirmation', { incident: report.originalData, isSOS: false })}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }} numberOfLines={1}>
            {report.type}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: fonts.sm, marginTop: 4 }} numberOfLines={1}>
            {report.date}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: `${report.statusColor}20`, flexShrink: 1 }]}>
          <Text style={{ color: report.statusColor, fontSize: fonts.xs, fontWeight: fonts.bold }} numberOfLines={1}>
            {report.status.replace(/_/g, ' ')}
          </Text>
        </View>
      </View>
      <View style={styles.locationRow}>
        <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.textSecondary} />
        <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, marginLeft: 4, flex: 1 }} numberOfLines={2}>
          {report.location}
        </Text>
      </View>
    </TouchableOpacity>
  ), [colors, fonts, radius, navigation]);

  const renderEmptyState = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
        <MaterialCommunityIcons name="shield-check-outline" size={80} color={colors.border} />
        <Text style={{ color: colors.textMuted, fontSize: fonts.lg, marginTop: spacing.md }}>No {mainTab.toLowerCase()} reports</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <NetworkBanner />

      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md }]}>
        <Text style={[styles.title, { color: colors.text, fontSize: fonts.xxl }]}>
          {mainTab === 'Active' ? 'My Reports' : 'Emergency History'}
        </Text>
      </View>

      {/* Main Top Segmented Control */}
      <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
        <View style={[styles.mainTabsContainer, { backgroundColor: colors.surface, borderRadius: radius.md }]}>
          <TouchableOpacity
            style={[styles.mainTab, mainTab === 'Active' && { backgroundColor: colors.surfaceLight, borderRadius: radius.md }]}
            onPress={() => setMainTab('Active')}
          >
            <Text style={{ color: mainTab === 'Active' ? colors.text : colors.textMuted, fontWeight: fonts.bold }}>Active</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.mainTab, mainTab === 'History' && { backgroundColor: colors.surfaceLight, borderRadius: radius.md }]}
            onPress={() => setMainTab('History')}
          >
            <Text style={{ color: mainTab === 'History' ? colors.text : colors.textMuted, fontWeight: fonts.bold }}>Resolved</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={mainTab === 'Active' ? activeReports : historyReports}
          keyExtractor={item => item.id}
          renderItem={mainTab === 'Active' ? renderActiveItem : renderHistoryItem}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 + insets.bottom }}
          showsVerticalScrollIndicator={false}
          initialNumToRender={5}
          maxToRenderPerBatch={10}
          windowSize={5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  title: { fontWeight: '800', letterSpacing: -0.5 },
  mainTabsContainer: {
    flexDirection: 'row',
    padding: 4,
  },
  mainTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  card: {
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  timelineContainer: {
    marginTop: 8,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timelineLine: {
    alignItems: 'center',
    width: 20,
    marginRight: 12,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  timelineConnector: {
    position: 'absolute',
    top: 14,
    width: 2,
    height: 24,
    zIndex: 1,
  },
  timelineText: {
    fontSize: 15,
    fontWeight: '600',
  },
  etaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  actionButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
});

export default HistoryScreen;
