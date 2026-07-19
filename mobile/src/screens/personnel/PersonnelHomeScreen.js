import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert, ActivityIndicator, Image, Platform, Linking } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import * as Location from 'expo-location';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PersonnelHomeScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth(); 
  
  const [incidents, setIncidents] = useState([]);
  const [activeMission, setActiveMission] = useState(null);
  const [stats, setStats] = useState({ resolvedCount: 0, avgResponse: '0m 0s' });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState(null);
  const [isAvailable, setIsAvailable] = useState(user?.status !== 'Busy (Active)');
  
  const locationSubscription = useRef(null);
  const locationRef = useRef(null);
  const { socket } = useSocket();

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  // Handle Socket Events
  useEffect(() => {
    if (!socket) return;
    
    const handleNewIncident = () => {
        loadDashboardData();
    };

    socket.on('incidentCreated', handleNewIncident);
    socket.on('incidentUpdated', handleNewIncident);
    socket.on('unitAssigned', handleNewIncident);

    return () => {
        socket.off('incidentCreated', handleNewIncident);
        socket.off('incidentUpdated', handleNewIncident);
        socket.off('unitAssigned', handleNewIncident);
    };
  }, [socket]);

  const startTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(loc);

      locationSubscription.current = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, timeInterval: 10000, distanceInterval: 10 },
          (newLocation) => {
              setLocation(newLocation);
              if (socket && user) {
                  socket.emit('updateLocation', {
                      userId: user.id,
                      fullName: user.fullName,
                      department: user.department,
                      coordinates: [newLocation.coords.latitude, newLocation.coords.longitude],
                      timestamp: new Date().toISOString()
                  });
              }
          }
      );
  };

  const loadDashboardData = async () => {
    try {
        // 1. Fetch Active Mission
        try {
            const activeRes = await api.get('/incidents/active-mission');
            if (activeRes.data?.status === 'success' && activeRes.data.data) {
                setActiveMission(activeRes.data.data);
                setIsAvailable(false);
            } else {
                setActiveMission(null);
            }
        } catch (err) {
            console.log('Active mission fetch error or none active', err.message);
            setActiveMission(null);
        }

        // 2. Fetch Stats
        try {
            const statsRes = await api.get('/incidents/personnel/stats');
            if (statsRes.data?.status === 'success') {
                setStats(statsRes.data.data);
            }
        } catch (err) {
            console.log('Stats fetch error (maybe backend not restarted?)', err.message);
        }

        // 3. Fetch Nearby Incidents
        try {
            const loc = locationRef.current || await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            if (loc) {
                const dept = user?.department || '';
                const nearbyRes = await api.get(`/incidents/nearby?lat=${loc.coords.latitude}&lng=${loc.coords.longitude}&department=${dept}`);
                if (nearbyRes.data?.status === 'success') {
                    setIncidents(nearbyRes.data.data || []);
                }
            }
        } catch (err) {
            console.log('Nearby incidents fetch error', err.message);
        }

    } catch (err) {
        console.error('Failed to load dashboard data wrapper', err);
    } finally {
        setLoading(false);
        setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!location) {
          startTracking().then(() => loadDashboardData());
      } else {
          loadDashboardData();
      }
    }, [user])
  );

  useEffect(() => {
      return () => {
          if (locationSubscription.current) {
              locationSubscription.current.remove();
          }
      };
  }, []);
  const [timeElapsedStr, setTimeElapsedStr] = useState('00:00');

  useEffect(() => {
      let interval;
      if (activeMission && activeMission.timestamp) {
          interval = setInterval(() => {
              const diff = Date.now() - new Date(activeMission.timestamp).getTime();
              const minutes = Math.floor(diff / 60000);
              const seconds = Math.floor((diff % 60000) / 1000);
              setTimeElapsedStr(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
          }, 1000);
      } else {
          setTimeElapsedStr('00:00');
      }
      return () => clearInterval(interval);
  }, [activeMission]);
  const onRefresh = () => {
      setRefreshing(true);
      loadDashboardData();
  };


  const handleNavigate = (incident) => {
    const [lat, lng] = incident.coordinates;
    const url = Platform.select({
      ios: `maps:${lat},${lng}?q=${lat},${lng}`,
      android: `geo:${lat},${lng}?q=${lat},${lng}`
    });
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'Could not open maps application.');
    });
  };

  const handleViewActiveDetails = () => {
      if (activeMission) {
          navigation.navigate('ActiveMission', { incident: activeMission });
      }
  };

  const handleViewPendingDetails = (incidentId) => {
      const target = incidents.find(i => i.id === incidentId);
      if (target) {
          navigation.navigate('MissionDetails', { incident: target });
      } else {
          navigation.navigate('Reports', { 
              screen: 'HistoryMain',
              params: { openIncidentId: incidentId } 
          });
      }
  };

  // --- Components ---
  const renderHeader = () => (
      <View style={styles.header}>
          <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Sahulat 911</Text>
          </View>
          <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Alerts')}>
                  <MaterialCommunityIcons name="bell-outline" size={24} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Settings')}>
                  <MaterialCommunityIcons name="cog-outline" size={24} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                  <Image 
                      source={{ uri: user?.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.fullName || 'User') + '&background=1C1C1E&color=FF3B30' }} 
                      style={styles.avatar} 
                  />
              </TouchableOpacity>
          </View>
      </View>
  );

  const handleStatusToggle = async (statusLabel) => {
      const available = statusLabel === 'Available';
      setIsAvailable(available);
      
      const newStatus = available ? 'Available' : 'Busy (Active)';
      try {
          await api.put('/auth/profile', { userId: user.id, data: { status: newStatus } });
          
          if (socket) {
              // Optionally emit to socket if backend doesn't broadcast automatically
              socket.emit('personnelStatusChange', { userId: user.id, status: newStatus });
          }
      } catch (err) {
          console.error('Failed to update status on backend', err);
      }
  };

  const renderStatusToggle = () => (
      <View style={styles.statusToggleContainer}>
          <View style={styles.statusToggle}>
              <TouchableOpacity 
                 style={[styles.statusBtn, isAvailable && styles.statusBtnActive]}
                 onPress={() => handleStatusToggle('Available')}
              >
                 {isAvailable && <View style={styles.statusDot} />}
                 <Text style={[styles.statusText, isAvailable && { color: '#FFF' }]}>Available</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                 style={[styles.statusBtn, !isAvailable && styles.statusBtnBusy]}
                 onPress={() => handleStatusToggle('Busy')}
              >
                 <Text style={[styles.statusText, !isAvailable && { color: '#FFF' }]}>Busy</Text>
              </TouchableOpacity>
          </View>
      </View>
  );

  const renderActiveMission = () => {
      if (!activeMission) return null;
      
      const distance = activeMission.distanceKm ? `${activeMission.distanceKm.toFixed(1)} km` : '1.2 km';

      return (
          <View style={styles.section}>
              <Text style={styles.sectionTitle}>ACTIVE MISSION</Text>
              <View style={styles.activeMissionCard}>
                  <View style={styles.activeGlow} />
                  
                  <View style={styles.activeCardHeader}>
                      <View style={styles.activeIconBox}>
                          <MaterialCommunityIcons name="medical-bag" size={28} color="#FF3B30" />
                      </View>
                      <View style={styles.activeHeaderInfo}>
                          <Text style={styles.incidentIdText}>Incident ID: {activeMission.id || `#INC-${Math.floor(Math.random() * 9000) + 1000}`}</Text>
                          <Text style={styles.incidentTypeTitle}>{activeMission.type}</Text>
                      </View>
                      <View style={styles.priorityBadge}>
                          <Text style={styles.priorityText}>PRIORITY HIGH</Text>
                      </View>
                  </View>

                  <View style={styles.metricsRow}>
                      <View style={styles.metricBox}>
                          <Text style={styles.metricLabel}>DISTANCE</Text>
                          <Text style={styles.metricValue}>{distance}</Text>
                      </View>
                      <View style={styles.metricBox}>
                          <Text style={styles.metricLabel}>TIME ELAPSED</Text>
                          <Text style={[styles.metricValue, { color: '#FF3B30' }]}>{timeElapsedStr}</Text>
                      </View>
                  </View>

                  <View style={styles.activeActions}>
                      <TouchableOpacity style={styles.navBtn} onPress={() => handleNavigate(activeMission)}>
                          <MaterialCommunityIcons name="navigation-variant" size={20} color="#FFF" />
                          <Text style={styles.navBtnText}>Navigate</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.detailsBtn} onPress={handleViewActiveDetails}>
                          <Text style={styles.detailsBtnText}>Details</Text>
                      </TouchableOpacity>
                  </View>
              </View>
          </View>
      );
  };

  const renderStats = () => (
      <View style={styles.statsRow}>
          <TouchableOpacity 
              style={styles.statCard}
              onPress={() => navigation.navigate('Reports', { screen: 'HistoryMain', params: { activeTab: 'Resolved' } })}
          >
              <View style={styles.statHeader}>
                  <View style={styles.statIconBlue}>
                      <MaterialCommunityIcons name="check-all" size={16} color="#3B82F6" />
                  </View>
              </View>
              <Text style={styles.statValue}>{stats.resolvedCount}</Text>
              <Text style={styles.statLabel}>Incidents Resolved</Text>
          </TouchableOpacity>

          <TouchableOpacity 
              style={styles.statCard}
              onPress={() => navigation.navigate('Reports', { screen: 'HistoryMain', params: { activeTab: 'Resolved' } })}
          >
              <View style={styles.statHeader}>
                  <View style={styles.statIconRed}>
                      <MaterialCommunityIcons name="timer-outline" size={16} color="#FF3B30" />
                  </View>
              </View>
              <Text style={styles.statValue}>{stats.avgResponse}</Text>
              <Text style={styles.statLabel}>Avg Response</Text>
          </TouchableOpacity>
      </View>
  );

  const renderPendingDispatches = () => {
      return (
          <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>PENDING DISPATCHES</Text>
                  <Text style={styles.sectionBadge}>{incidents.length} Active Nearby</Text>
              </View>
              
              {!isAvailable ? (
                  <View style={[styles.emptyContainer, { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 16, alignItems: 'center' }]}>
                      <MaterialCommunityIcons name="sleep" size={48} color="#555" />
                      <Text style={[styles.emptyText, { color: '#888', marginTop: 10, fontWeight: 'bold' }]}>You are currently set to Busy.</Text>
                      <Text style={[styles.emptySubtext, { color: '#666', fontSize: 12, marginTop: 4 }]}>Switch to Available to receive new missions.</Text>
                  </View>
              ) : incidents.length === 0 ? (
                  <View style={[styles.emptyContainer, { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 16, alignItems: 'center' }]}>
                      <MaterialCommunityIcons name="check-circle-outline" size={48} color={colors.success} />
                      <Text style={[styles.emptyText, { color: colors.textSecondary, marginTop: 10 }]}>No pending emergencies nearby</Text>
                  </View>
              ) : (
                  incidents.slice(0, 5).map((item) => {
                      let iconColor = '#3B82F6';
                      let iconName = 'fire-truck';
                      if (item.type === 'MEDICAL') { iconColor = '#EF4444'; iconName = 'ambulance'; }
                      if (item.type === 'POLICE') { iconColor = '#3B82F6'; iconName = 'police-badge'; }
                      if (item.type === 'FIRE') { iconColor = '#F59E0B'; iconName = 'fire-truck'; }

                      return (
                          <TouchableOpacity 
                              key={item.id} 
                              style={styles.pendingCard} 
                              onPress={() => handleViewPendingDetails(item.id)}
                          >
                              <View style={[styles.pendingIconBox, { backgroundColor: `${iconColor}20` }]}>
                                  <MaterialCommunityIcons name={iconName} size={20} color={iconColor} />
                              </View>
                              <View style={styles.pendingInfo}>
                                  <Text style={styles.pendingTitle}>{item.type}</Text>
                                  <Text style={styles.pendingSubtitle} numberOfLines={1}>
                                      {item.location} • {item.distanceKm !== undefined ? `${item.distanceKm.toFixed(1)}km away` : 'Distance unknown'}
                                  </Text>
                              </View>
                              <MaterialCommunityIcons name="chevron-right" size={24} color="#666" />
                          </TouchableOpacity>
                      );
                  })
              )}
          </View>
      );
  };


  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {renderHeader()}
      
      {loading ? (
          <View style={styles.loaderContainer}>
              <ActivityIndicator color="#FF3B30" size="large" />
          </View>
      ) : (
          <FlatList
              data={[{ key: 'content' }]}
              renderItem={() => (
                  <View style={styles.content}>
                      {renderStatusToggle()}
                      {renderActiveMission()}
                      {renderStats()}
                      {renderPendingDispatches()}
                  </View>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF3B30" />}
          />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#101010' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingBottom: 120 },
  content: { padding: 20 },
  
  // Header
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFB8B8' },
  iconBtn: { padding: 4 },
  avatar: { width: 32, height: 32, borderRadius: 16 },

  // Status Toggle
  statusToggleContainer: { marginBottom: 30 },
  statusToggle: {
      flexDirection: 'row',
      backgroundColor: '#1C1C1E',
      borderRadius: 12,
      padding: 4,
  },
  statusBtn: {
      flex: 1,
      flexDirection: 'row',
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
  },
  statusBtnActive: { backgroundColor: '#FF3B30' },
  statusBtnBusy: { backgroundColor: '#4C4C4E' },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF' },
  statusText: { fontSize: 15, fontWeight: 'bold', color: '#8E8E93' },

  // Sections
  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 13, letterSpacing: 2, color: '#FFB8B8', fontWeight: 'bold', marginBottom: 16, textTransform: 'uppercase' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionBadge: { color: '#FF3B30', fontSize: 13, fontWeight: 'bold' },

  // Active Mission
  activeMissionCard: {
      backgroundColor: '#1C1C1E',
      borderRadius: 20,
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
  },
  activeGlow: {
      position: 'absolute',
      left: 0, top: 20, bottom: 20,
      width: 4,
      backgroundColor: '#FF3B30',
      borderTopRightRadius: 4,
      borderBottomRightRadius: 4,
  },
  activeCardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  activeIconBox: {
      width: 48, height: 48, borderRadius: 14,
      borderWidth: 1, borderColor: '#FF3B30',
      backgroundColor: 'rgba(255, 59, 48, 0.1)',
      alignItems: 'center', justifyContent: 'center',
      marginRight: 16,
  },
  activeHeaderInfo: { flex: 1 },
  incidentIdText: { color: '#A1A1AA', fontSize: 13, marginBottom: 4 },
  incidentTypeTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', lineHeight: 28 },
  priorityBadge: {
      backgroundColor: 'rgba(255, 59, 48, 0.2)',
      paddingHorizontal: 8, paddingVertical: 4,
      borderRadius: 6,
  },
  priorityText: { color: '#FF3B30', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  metricBox: {
      flex: 1,
      backgroundColor: '#2C2C2E',
      borderRadius: 12,
      padding: 16,
  },
  metricLabel: { color: '#A1A1AA', fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  metricValue: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },

  activeActions: { flexDirection: 'row', gap: 12 },
  navBtn: {
      flex: 2, flexDirection: 'row',
      backgroundColor: '#FF3B30',
      paddingVertical: 14, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  navBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  detailsBtn: {
      flex: 1, backgroundColor: '#3A3A3C',
      paddingVertical: 14, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center',
  },
  detailsBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 30 },
  statCard: {
      flex: 1, backgroundColor: '#1C1C1E',
      borderRadius: 20, padding: 20,
  },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  statIconBlue: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(59, 130, 246, 0.2)', alignItems: 'center', justifyContent: 'center' },
  statGrowthBlue: { color: '#3B82F6', fontSize: 12, fontWeight: 'bold' },
  statIconRed: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255, 59, 48, 0.2)', alignItems: 'center', justifyContent: 'center' },
  statGrowthRed: { color: '#FF3B30', fontSize: 12, fontWeight: 'bold' },
  statValue: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { color: '#A1A1AA', fontSize: 13 },

  // Pending Dispatches
  pendingCard: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: '#1C1C1E',
      padding: 16, borderRadius: 16, marginBottom: 12,
  },
  pendingIconBox: {
      width: 44, height: 44, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center', marginRight: 16,
  },
  pendingInfo: { flex: 1 },
  pendingTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  pendingSubtitle: { color: '#A1A1AA', fontSize: 13 },

});

export default PersonnelHomeScreen;
