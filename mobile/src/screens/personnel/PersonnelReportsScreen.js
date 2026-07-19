// ============================================
// Sahulat 911 - Personnel Reports Screen
// Shows Active (nearby) and Resolved missions
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Linking, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import GlassCard from '../../components/common/GlassCard';
import api from '../../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { useSocket } from '../../context/SocketContext';

const PersonnelReportsScreen = ({ navigation, route }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { socket } = useSocket();
  
  const [activeTab, setActiveTab] = useState('Active'); // 'Active' | 'Resolved'
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Handle Socket Events for Live Updates
  useEffect(() => {
    if (!socket) return;
    
    const handleNewIncident = () => {
        fetchData();
    };

    socket.on('incidentCreated', handleNewIncident);
    socket.on('incidentUpdated', handleNewIncident);
    socket.on('unitAssigned', handleNewIncident);

    return () => {
        socket.off('incidentCreated', handleNewIncident);
        socket.off('incidentUpdated', handleNewIncident);
        socket.off('unitAssigned', handleNewIncident);
    };
  }, [socket, activeTab]);

  // Check if we need to open a specific report immediately or switch tabs
  useEffect(() => {
    if (route.params?.openIncidentId) {
      setActiveTab('Active');
    }
    if (route.params?.activeTab) {
      setActiveTab(route.params.activeTab);
    }
  }, [route.params?.openIncidentId, route.params?.activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === 'Resolved') {
        const res = await api.get('/incidents/personnel/history');
        if (res.data?.status === 'success') {
            setIncidents(res.data.data || []);
        }
      } else {
        // Active - fetch nearby
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const dept = user?.department || '';
        const res = await api.get(`/incidents/nearby?lat=${loc.coords.latitude}&lng=${loc.coords.longitude}&department=${dept}`);
        if (res.data && res.data.status === 'success') {
           setIncidents(res.data.data || []);
           
           // If we have an openIncidentId pending, navigate to it now that we have data
           if (route.params?.openIncidentId) {
             const target = (res.data.data || []).find(i => i.id === route.params.openIncidentId);
             if (target) {
               // Clear param so it doesn't loop
               navigation.setParams({ openIncidentId: null });
               navigation.navigate('MissionDetails', { incident: target });
             }
           }
        }
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchData();
    }, [activeTab])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleCall = (phone) => {
    if (!phone) return;
    let phoneNumber = phone;
    if (Platform.OS !== 'android') {
      phoneNumber = `telprompt:${phone}`;
    } else {
      phoneNumber = `tel:${phone}`;
    }
    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (!supported) {
          console.log('Phone number is not available');
        } else {
          return Linking.openURL(phoneNumber);
        }
      })
      .catch(err => console.log(err));
  };

  const handleViewDetails = (incident) => {
    const isResolved = activeTab === 'Resolved';
    navigation.navigate('MissionDetails', { incident, isHistory: isResolved });
  };

  const renderItem = ({ item }) => {
    const isResolved = activeTab === 'Resolved';
    const isAccepted = !isResolved && item.status !== 'REQUEST_SUBMITTED';
    const distanceText = item.distanceKm !== undefined ? `${item.distanceKm.toFixed(1)} km away` : 'Distance unknown';
    
    // Format Time: e.g. "10:30 AM"
    const reportDate = new Date(item.timestamp);
    const timeString = reportDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateString = reportDate.toLocaleDateString();

    let responseTimeStr = null;
    if (isResolved && item.timeline) {
      const arrivedEvent = item.timeline.find(t => t.state === 'UNIT_ARRIVED');
      if (arrivedEvent) {
        const start = new Date(item.timestamp);
        const end = new Date(arrivedEvent.timestamp);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          const diffSecs = Math.floor((end - start) / 1000);
          const m = Math.floor(diffSecs / 60);
          const s = diffSecs % 60;
          responseTimeStr = `${m}m ${s}s`;
        }
      }
    }

    return (
      <TouchableOpacity onPress={() => handleViewDetails(item)} activeOpacity={0.9}>
        <GlassCard style={styles.card}>
           <View style={styles.cardHeader}>
               <View style={styles.headerLeft}>
                  <View style={[styles.iconBox, { backgroundColor: isResolved ? colors.success + '20' : colors.error + '20' }]}>
                     <MaterialCommunityIcons name={isResolved ? "check-decagram" : "alert-decagram"} size={24} color={isResolved ? colors.success : colors.error} />
                  </View>
                  <View>
                      <Text style={[styles.cardTitle, { color: colors.text }]}>{item.type || 'Emergency'}</Text>
                      {!isResolved && <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>{distanceText}</Text>}
                  </View>
               </View>
               <View style={[styles.severityBadge, isResolved && { backgroundColor: colors.success + '20', borderColor: colors.success + '40' }]}>
                  <Text style={[styles.severityText, isResolved && { color: colors.success }]}>{isResolved ? 'RESOLVED' : (item.severity || 'HIGH')}</Text>
               </View>
           </View>

           <View style={styles.cardBody}>
               <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={2}>
                   <MaterialCommunityIcons name="map-marker-outline" size={14} color={isResolved ? colors.success : colors.accent} /> {item.location}
               </Text>
               <View style={styles.timeRow}>
                   <MaterialCommunityIcons name="clock-outline" size={14} color={colors.textSecondary} />
                   <Text style={[styles.timeText, { color: colors.textSecondary }]}> Reported at {timeString} on {dateString}</Text>
               </View>
               {isResolved && responseTimeStr && (
                 <View style={[styles.timeRow, { marginTop: 4 }]}>
                     <MaterialCommunityIcons name="timer-outline" size={14} color={colors.success} />
                     <Text style={[styles.timeText, { color: colors.success, fontWeight: 'bold' }]}> Response Time: {responseTimeStr}</Text>
                 </View>
               )}
               {!isResolved && (
                 <Text style={[styles.descText, { color: colors.text }]} numberOfLines={2}>
                     {item.description}
                 </Text>
               )}
           </View>

           {/* Action Footer */}
           <View style={styles.cardFooter}>
               {!isResolved && (
                   item.reporterPhone ? (
                       <TouchableOpacity 
                           style={[styles.callBtn, { borderColor: colors.border }]}
                           onPress={() => handleCall(item.reporterPhone)}
                       >
                           <MaterialCommunityIcons name="phone" size={18} color="#4ADE80" />
                           <Text style={[styles.callBtnText, { color: "#4ADE80" }]}>Call Reporter</Text>
                       </TouchableOpacity>
                   ) : (
                       <View style={[styles.callBtn, { borderColor: colors.border, opacity: 0.5 }]}>
                           <MaterialCommunityIcons name="phone-off" size={18} color={colors.textSecondary} />
                           <Text style={[styles.callBtnText, { color: colors.textSecondary }]}>No Contact</Text>
                       </View>
                   )
               )}

               <TouchableOpacity 
                  style={[
                    styles.acceptBtn, 
                    isAccepted && styles.disabledBtn, 
                    { 
                      backgroundColor: isResolved ? 'rgba(76, 175, 80, 0.1)' : (isAccepted ? 'rgba(150, 150, 150, 0.1)' : 'rgba(255, 59, 48, 0.1)'), 
                      borderColor: isResolved ? 'rgba(76, 175, 80, 0.3)' : (isAccepted ? 'rgba(150, 150, 150, 0.3)' : 'rgba(255, 59, 48, 0.3)'),
                      borderWidth: 1
                    }
                  ]}
                  disabled={isAccepted && !isResolved}
                  onPress={() => handleViewDetails(item)}
                  activeOpacity={0.8}
               >
                   <MaterialCommunityIcons name="clipboard-text-outline" size={18} color={isResolved ? "#4CAF50" : (isAccepted ? "#999" : "#FF3B30")} />
                   <Text style={[styles.acceptBtnText, { color: isResolved ? '#4CAF50' : (isAccepted ? '#999' : '#FF3B30') }]}>
                     {isResolved ? 'View Details' : (isAccepted ? 'Already Taken' : 'View Details')}
                   </Text>
               </TouchableOpacity>
           </View>
        </GlassCard>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: '#101010', paddingTop: insets.top }]}>
        <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: '#FFF' }]}>Fleet Reports</Text>
            <Text style={styles.headerSubtitle}>REAL-TIME RESPONSE TRACKING</Text>
        </View>

        <View style={styles.tabContainer}>
           <View style={[styles.tabSegment, { backgroundColor: '#1C1C1E' }]}>
              <TouchableOpacity 
                 style={[styles.tabBtn, activeTab === 'Active' && { backgroundColor: '#FF3B30' }]}
                 onPress={() => setActiveTab('Active')}
              >
                 <Text style={[styles.tabText, { color: activeTab === 'Active' ? '#FFF' : '#8E8E93' }]}>Active</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                 style={[styles.tabBtn, activeTab === 'Resolved' && { backgroundColor: '#4C4C4E' }]}
                 onPress={() => setActiveTab('Resolved')}
              >
                 <Text style={[styles.tabText, { color: activeTab === 'Resolved' ? '#FFF' : '#8E8E93' }]}>Resolved</Text>
              </TouchableOpacity>
           </View>
        </View>
        
        {loading ? (
            <View style={styles.center}>
                <ActivityIndicator color={colors.primary} size="large" />
            </View>
        ) : incidents.length === 0 ? (
            <View style={styles.center}>
                <MaterialCommunityIcons name="clipboard-text-off-outline" size={64} color="#333" />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No {activeTab.toLowerCase()} reports found.</Text>
            </View>
        ) : (
            <FlatList
                data={incidents}
                keyExtractor={item => item.id || item._id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            />
        )}
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 20, paddingBottom: 10 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
    headerSubtitle: { fontSize: 11, color: '#FF3B30', fontWeight: 'bold', letterSpacing: 1.5 },
    tabContainer: { paddingHorizontal: 20, paddingBottom: 16 },
    tabSegment: {
      flexDirection: 'row',
      borderRadius: 20,
      padding: 4,
    },
    tabBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 16,
      alignItems: 'center',
    },
    tabText: {
      fontWeight: 'bold',
      fontSize: 14,
    },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { marginTop: 16, fontSize: 16 },
    listContent: { padding: 16, paddingBottom: 100 },
    card: {
        marginBottom: 16,
        padding: 16,
        backgroundColor: '#1C1C1E', // Darker card for premium look
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    cardSubtitle: {
        fontSize: 13,
    },
    severityBadge: {
        backgroundColor: 'rgba(255, 69, 58, 0.15)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: 'rgba(255, 69, 58, 0.3)',
    },
    severityText: {
        color: '#FF453A',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    cardBody: {
        marginBottom: 16,
    },
    locationText: {
        fontSize: 14,
        marginBottom: 6,
        lineHeight: 20,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    timeText: {
        fontSize: 13,
        fontWeight: '500',
    },
    descText: {
        fontSize: 14,
        lineHeight: 20,
    },
    cardFooter: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        paddingTop: 16,
        gap: 10,
    },
    callBtn: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        gap: 6,
    },
    callBtnText: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    acceptBtn: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    disabledBtn: {
        opacity: 0.5,
    },
    acceptBtnText: {
        fontWeight: 'bold',
        fontSize: 14,
    }
});

export default PersonnelReportsScreen;
