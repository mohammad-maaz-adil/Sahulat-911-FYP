// ============================================
// Sahulat 911 - Mission Details Screen
// Allows Fleet Personnel to review an incident
// before accepting it.
// ============================================

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import HeaderBar from '../../components/common/HeaderBar';
import GlassCard from '../../components/common/GlassCard';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import api from '../../services/api';

const getMapHTML = (coords, isDark) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { width: 100%; height: 100%; margin: 0; padding: 0; background: ${isDark ? '#1C1C1E' : '#F8FAFC'}; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([${coords[0]}, ${coords[1]}], 16);
    
    L.tileLayer(${isDark ? "'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'" : "'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'"}, {
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    var icon = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#FF2D20;border-radius:8px;border:2px solid white;box-shadow:0 0 10px rgba(255,45,32,0.8);"></div>',
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    L.marker([${coords[0]}, ${coords[1]}], {icon: icon}).addTo(map);
  </script>
</body>
</html>
`;

const MissionDetailsScreen = ({ navigation, route }) => {
  const { incident } = route.params;
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [accepting, setAccepting] = useState(false);

  const coords = incident.coordinates || [24.8607, 67.0011];
  const distanceText = incident.distanceKm !== undefined ? `${incident.distanceKm.toFixed(1)} km away` : 'Distance unknown';

  const handleAccept = async () => {
    setAccepting(true);
    try {
      const res = await api.post(`/incidents/${incident.id}/accept`);
      if (res.data && res.data.status === 'success') {
        Alert.alert('Success', 'You are now assigned to this mission.');
        // Pop current screen off so it doesn't linger in the stack history
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
        // Navigate across to the Home tab and ActiveMission screen
        navigation.navigate('Home', { 
          screen: 'ActiveMission', 
          params: { incident: res.data.data } 
        });
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || err.message || 'Failed to accept incident.');
    } finally {
      setAccepting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HeaderBar title="Mission Details" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: spacing.xl }}>
          
          <GlassCard style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.error + '20' }]}>
                  <MaterialCommunityIcons name="alert-decagram" size={24} color={colors.error} />
                </View>
                <View>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{incident.type || 'Emergency'}</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>{distanceText}</Text>
                </View>
              </View>
              <View style={styles.severityBadge}>
                <Text style={styles.severityText}>{incident.severity || 'HIGH'}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={3}>
                <MaterialCommunityIcons name="map-marker-outline" size={14} color={colors.accent} /> {incident.location}
              </Text>
            </View>
          </GlassCard>

          <View style={[styles.mapContainer, { borderColor: 'rgba(255,255,255,0.05)', backgroundColor: colors.surface, borderRadius: radius.lg }]}>
            {Platform.OS === 'web' ? (
              <iframe
                srcDoc={getMapHTML(coords, isDark)}
                style={{ width: '100%', height: '100%', border: 0 }}
              />
            ) : (
              <WebView
                source={{ html: getMapHTML(coords, isDark) }}
                scrollEnabled={false}
                style={{ flex: 1, backgroundColor: colors.surface }}
              />
            )}
          </View>

          <GlassCard style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>REPORTER DETAILS</Text>
            <Text style={[styles.detailText, { color: colors.text }]}>Name: {incident.reporterName || 'Unknown'}</Text>
            <Text style={[styles.detailText, { color: colors.text }]}>Phone: {incident.reporterPhone || 'Unknown'}</Text>
          </GlassCard>

          <GlassCard style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>DESCRIPTION</Text>
            <Text style={[styles.descText, { color: colors.textSecondary }]}>{incident.description}</Text>
            
            {incident.mediaUri && (
              <View style={{ marginTop: spacing.lg }}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted, marginBottom: 8 }]}>INCIDENT PHOTO</Text>
                <Image 
                  source={{ uri: incident.mediaUri }} 
                  style={{ width: '100%', height: 200, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)' }} 
                  resizeMode="cover" 
                />
              </View>
            )}
          </GlassCard>

        </View>
      </ScrollView>

      {!route.params?.isHistory && incident.status === 'REQUEST_SUBMITTED' && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 40), backgroundColor: colors.background }]}>
          <TouchableOpacity 
            style={[
              styles.acceptBtn, 
              { 
                backgroundColor: 'rgba(16, 185, 129, 0.1)', 
                borderColor: 'rgba(16, 185, 129, 0.3)', 
                borderWidth: 1 
              }
            ]}
            disabled={accepting}
            onPress={handleAccept}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="check-circle-outline" size={20} color="#10B981" />
            <Text style={[styles.acceptBtnText, { color: '#10B981' }]}>
              {accepting ? 'Accepting...' : 'Accept Mission'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  cardSubtitle: { fontSize: 13 },
  severityBadge: { backgroundColor: 'rgba(255, 69, 58, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255, 69, 58, 0.2)' },
  severityText: { color: '#FF453A', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  cardBody: { marginBottom: 4 },
  locationText: { fontSize: 14, lineHeight: 20 },
  mapContainer: { height: 200, overflow: 'hidden', borderWidth: 1, marginBottom: 16 },
  sectionTitle: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  detailText: { fontSize: 14, marginBottom: 4 },
  descText: { fontSize: 14, lineHeight: 20 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  acceptBtn: { flexDirection: 'row', paddingVertical: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8 },
  acceptBtnText: { fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 }
});

export default MissionDetailsScreen;
