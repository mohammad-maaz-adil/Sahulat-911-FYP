import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform, ScrollView, BackHandler } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import HeaderBar from '../../components/common/HeaderBar';
import GlassCard from '../../components/common/GlassCard';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../services/api'; 
import { useAuth } from '../../context/AuthContext';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { useSocket } from '../../context/SocketContext';

const getMapHTML = (coords, isDark, userCoords) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet-routing-machine@latest/dist/leaflet-routing-machine.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script src="https://unpkg.com/leaflet-routing-machine@latest/dist/leaflet-routing-machine.js"></script>
  <style>
    body, html, #map { width: 100%; height: 100%; margin: 0; padding: 0; background: ${isDark ? '#1C1C1E' : '#F8FAFC'}; }
    .leaflet-routing-container { display: none !important; } /* Hide the text directions box */
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([${coords[0]}, ${coords[1]}], 14);
    
    L.tileLayer(${isDark ? "'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'" : "'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'"}, {
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    var incidentIcon = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#FF2D20;border-radius:8px;border:2px solid white;box-shadow:0 0 10px rgba(255,45,32,0.8);"></div>',
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    L.marker([${coords[0]}, ${coords[1]}], {icon: incidentIcon}).addTo(map);

    ${userCoords ? `
    var userIcon = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#4ADE80;border-radius:8px;border:2px solid white;box-shadow:0 0 10px rgba(74,222,128,0.8);"></div>',
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    L.marker([${userCoords[0]}, ${userCoords[1]}], {icon: userIcon}).addTo(map);

    L.Routing.control({
      waypoints: [
        L.latLng(${userCoords[0]}, ${userCoords[1]}),
        L.latLng(${coords[0]}, ${coords[1]})
      ],
      routeWhileDragging: false,
      show: false,
      addWaypoints: false,
      createMarker: function() { return null; },
      lineOptions: {
        styles: [{color: '#007AFF', opacity: 0.8, weight: 5}]
      }
    }).addTo(map);

    // Fit bounds to show both markers
    var bounds = L.latLngBounds(
        L.latLng(${userCoords[0]}, ${userCoords[1]}),
        L.latLng(${coords[0]}, ${coords[1]})
    );
    map.fitBounds(bounds, { padding: [30, 30] });
    ` : ''}
  </script>
</body>
</html>
`;

const ActiveMissionScreen = () => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const [incident, setIncident] = useState(route.params?.incident);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(incident?.status || 'UNIT_EN_ROUTE');
  const [userCoords, setUserCoords] = useState(null);
  const locationSubscription = useRef(null);
  const { socket } = useSocket();

  const coords = incident?.coordinates || [24.8607, 67.0011];

  useEffect(() => {
      // Start continuous tracking during active mission
      const startTracking = async () => {
          try {
              const { status: foregroundStatus } = await Location.getForegroundPermissionsAsync();
              if (foregroundStatus !== 'granted') return;

              const initialLoc = await Location.getCurrentPositionAsync({});
              if (initialLoc) {
                  setUserCoords([initialLoc.coords.latitude, initialLoc.coords.longitude]);
              }

              locationSubscription.current = await Location.watchPositionAsync(
                  {
                      accuracy: Location.Accuracy.High,
                      timeInterval: 10000, // Every 10 seconds
                      distanceInterval: 10,
                  },
                  (newLocation) => {
                      setUserCoords([newLocation.coords.latitude, newLocation.coords.longitude]);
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
          } catch (err) {
              console.warn('Active mission tracking error:', err);
          }
      };

      startTracking();

      return () => {
          if (locationSubscription.current) {
              locationSubscription.current.remove();
          }
      };
  }, [user, socket]);

  const updateStatus = async (newStatus) => {
      setLoading(true);
      try {
          const res = await api.put(`/incidents/${incident.id}/status`, { status: newStatus });
          if (res.data?.status === 'success') {
              setStatus(newStatus);
              if (newStatus === 'REQUEST_COMPLETED') {
                  Alert.alert('Mission Resolved', 'Great job! You are now available for new requests.', [
                      {
                          text: 'OK',
                          onPress: () => {
                              navigation.dispatch(
                                CommonActions.reset({
                                  index: 0,
                                  routes: [{ name: 'HomeMain' }],
                                })
                              );
                          }
                      }
                  ]);
              }
          }
      } catch (err) {
          Alert.alert('Error', err.response?.data?.message || err.message || 'Failed to update status.');
      } finally {
          setLoading(false);
      }
  };

  const getNextStatusAction = () => {
      switch (status) {
          case 'REQUEST_SUBMITTED':
          case 'REQUEST_RECEIVED':
          case 'UNIT_ASSIGNED':
          case 'UNIT_DISPATCHED':
              return { label: 'MARK AS EN ROUTE', color: '#007AFF', next: 'UNIT_EN_ROUTE' };
          case 'UNIT_EN_ROUTE':
              return { label: 'MARK AS ARRIVED', color: '#007AFF', next: 'UNIT_ARRIVED' };
          case 'UNIT_ARRIVED':
              return { label: 'MARK AS RESOLVED', color: '#34C759', next: 'REQUEST_COMPLETED' };
          default:
              return null;
      }
  };

  const action = getNextStatusAction();

  if (!incident) {
      return (
          <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
             <Text style={{ color: colors.textSecondary }}>No active mission found.</Text>
          </View>
      );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HeaderBar title="Active Mission" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={styles.content}>
            <View style={styles.topAlert}>
                <MaterialCommunityIcons name="alert-circle" size={24} color="#FF453A" />
                <View style={{ flex: 1 }}>
                    <Text style={styles.topAlertText}>Deployed: {incident.type || 'Emergency'}</Text>
                    <Text style={{ color: '#FF453A', fontSize: 12 }}>Status: {status.replace(/_/g, ' ')}</Text>
                </View>
            </View>

            <View style={[styles.mapContainer, { borderColor: 'rgba(255,255,255,0.05)', backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                {Platform.OS === 'web' ? (
                <iframe
                    srcDoc={getMapHTML(coords, isDark, userCoords)}
                    style={{ width: '100%', height: '100%', border: 0 }}
                />
                ) : (
                <WebView
                    source={{ html: getMapHTML(coords, isDark, userCoords) }}
                    scrollEnabled={false}
                    style={{ flex: 1, backgroundColor: colors.surface }}
                />
                )}
            </View>

            <GlassCard style={styles.card}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>LOCATION</Text>
                <Text style={[styles.value, { color: colors.text }]} numberOfLines={3}>{incident.location}</Text>
                
                <View style={styles.divider} />

                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>DESCRIPTION</Text>
                <Text style={[styles.value, { color: colors.text }]} numberOfLines={5}>{incident.description}</Text>

                <View style={styles.divider} />

                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>REPORTER</Text>
                <Text style={[styles.value, { color: colors.accent }]}>{incident.reporterName || 'Unknown'} - {incident.reporterPhone || 'N/A'}</Text>
            </GlassCard>
        </View>
      </ScrollView>

      {action && (
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 40), backgroundColor: colors.background }]}>
            <TouchableOpacity 
                style={[styles.resolveBtn, { backgroundColor: action.color }]}
                onPress={() => updateStatus(action.next)}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#FFF" />
                ) : (
                    <>
                        <MaterialCommunityIcons name="update" size={24} color="#FFF" />
                        <Text style={styles.resolveBtnText}>{action.label}</Text>
                    </>
                )}
            </TouchableOpacity>
          </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  topAlert: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 69, 58, 0.1)',
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(255, 69, 58, 0.3)',
      marginBottom: 20,
      gap: 12,
  },
  topAlertText: {
      color: '#FF453A',
      fontWeight: 'bold',
      fontSize: 16,
  },
  mapContainer: { height: 250, overflow: 'hidden', borderWidth: 1, marginBottom: 20 },
  card: { padding: 20 },
  sectionTitle: {
      fontSize: 12,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 6,
  },
  value: { fontSize: 16, lineHeight: 24 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 16 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  resolveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 18,
      borderRadius: 16,
      gap: 10,
  },
  resolveBtnText: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 1,
  }
});

export default ActiveMissionScreen;
