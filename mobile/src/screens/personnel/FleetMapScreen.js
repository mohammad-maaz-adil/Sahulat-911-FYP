import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { useTheme } from '../../context/ThemeContext';

const getMapHTML = (lat, lng, isDark) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { width: 100%; height: 100%; margin: 0; padding: 0; background: ${isDark ? '#1C1C1E' : '#F8FAFC'}; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([${lat}, ${lng}], 14);
    
    L.tileLayer(${isDark ? "'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'" : "'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'"}, {
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    var userIcon = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#4ADE80;border-radius:8px;border:2px solid white;box-shadow:0 0 10px rgba(74,222,128,0.8);"></div>',
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    L.marker([${lat}, ${lng}], {icon: userIcon}).addTo(map);
  </script>
</body>
</html>
`;

const FleetMapScreen = () => {
  const { colors, isDark } = useTheme();
  const [location, setLocation] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation({ coords: { latitude: 24.8607, longitude: 67.0011 } }); // Default to Karachi
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  if (!location) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const lat = location.coords.latitude;
  const lng = location.coords.longitude;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {Platform.OS === 'web' ? (
        <iframe
          srcDoc={getMapHTML(lat, lng, isDark)}
          style={{ width: '100%', height: '100%', border: 0 }}
        />
      ) : (
        <WebView
          source={{ html: getMapHTML(lat, lng, isDark) }}
          style={{ flex: 1, backgroundColor: colors.background }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 }
});

export default FleetMapScreen;
