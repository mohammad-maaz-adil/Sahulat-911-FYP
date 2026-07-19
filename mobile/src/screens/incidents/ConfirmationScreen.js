import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Platform,
  Pressable,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { WebView } from 'react-native-webview';
import { createIncident, cancelIncident } from '../../services/incidentService';
import { getSocket, initSocket } from '../../services/socketService';
import { verifySafetyPin } from '../../services/authService';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';

const getMapHTML = (coords, responderLocation, isDark = true) => `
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

    var userIcon = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#FF2D20;border-radius:8px;border:2px solid white;box-shadow:0 0 10px rgba(255,45,32,0.8);"></div>',
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    L.marker([${coords[0]}, ${coords[1]}], {icon: userIcon}).addTo(map);

    ${responderLocation ? `
    var responderIcon = L.divIcon({
      html: '<div style="width:24px;height:24px;background:#007AFF;border-radius:12px;border:2px solid white;box-shadow:0 0 10px rgba(0,122,255,0.8);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:bold;">A</div>',
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    var responderMarker = L.marker([${responderLocation[0]}, ${responderLocation[1]}], {icon: responderIcon}).addTo(map);

    var bounds = L.latLngBounds([[${coords[0]}, ${coords[1]}], [${responderLocation[0]}, ${responderLocation[1]}]]);
    map.fitBounds(bounds, { padding: [30, 30] });
    ` : ''}

    window.updateResponderLocation = function(lat, lng) {
      if (typeof responderMarker !== 'undefined') {
        responderMarker.setLatLng([lat, lng]);
      } else {
        var responderIcon = L.divIcon({
          html: '<div style="width:24px;height:24px;background:#007AFF;border-radius:12px;border:2px solid white;box-shadow:0 0 10px rgba(0,122,255,0.8);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:bold;">A</div>',
          className: '',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });
        responderMarker = L.marker([lat, lng], {icon: responderIcon}).addTo(map);
      }
      var bounds = L.latLngBounds([[${coords[0]}, ${coords[1]}], [lat, lng]]);
      map.fitBounds(bounds, { padding: [30, 30] });
    };
  </script>
</body>
</html>
`;

const ConfirmationScreen = ({ navigation, route }) => {
  const { service, location, description, isSOS, incident: initialIncident, nature, severity } = route.params || {};
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  // Hide the bottom tab bar when we're on the active tracker view
  React.useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      navigation.getParent()?.setOptions({ tabBarStyle: undefined });
    };
  }, [navigation]);

  const [submitting, setSubmitting] = useState(false);
  const [isActiveTracker, setIsActiveTracker] = useState(isSOS || !!initialIncident);
  const [incident, setIncident] = useState(initialIncident || null);
  const [customDescription, setCustomDescription] = useState('');
  const [incidentImage, setIncidentImage] = useState(null);

  const pickImage = () => {
    Alert.alert(
      "Add Incident Photo",
      "Choose a photo source",
      [
        {
          text: "Camera",
          onPress: async () => {
            try {
              // Request permissions first
              const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
              if (permissionResult.granted === false) {
                Alert.alert("Permission Required", "You've refused to allow this app to access your camera!");
                return;
              }
              const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.2, // Compressed to reduce base64 size
                base64: true,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                const base64Data = result.assets[0].base64.replace(/\s+/g, ''); // Strip whitespace/newlines
                setIncidentImage(`data:image/jpeg;base64,${base64Data}`);
              }
            } catch (error) {
              console.warn("Camera error:", error);
            }
          }
        },
        {
          text: "Gallery",
          onPress: async () => {
            try {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.2, // Compressed to reduce base64 size
                base64: true,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                const base64Data = result.assets[0].base64.replace(/\s+/g, ''); // Strip whitespace/newlines
                setIncidentImage(`data:image/jpeg;base64,${base64Data}`);
              }
            } catch (error) {
              console.warn("Image picker error:", error);
            }
          }
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  // Active tracker states
  const [liveStatus, setLiveStatus] = useState(initialIncident?.status || 'REQUEST_SUBMITTED');
  const [responderLocation, setResponderLocation] = useState(null);
  const [eta, setEta] = useState('Calculating...');
  const webviewRef = useRef(null);

  // Cancel PIN modal state (cross-platform replacement for Alert.prompt)
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelPin, setCancelPin] = useState('');
  const cancelPinRef = useRef('');
  const [cancelling, setCancelling] = useState(false);

  // Full map modal
  const [showFullMap, setShowFullMap] = useState(false);
  
  // Full image modal
  const [showFullImage, setShowFullImage] = useState(false);

  // Dynamic Theme Color based on emergency type
  const incidentType = service?.label || incident?.type || 'Emergency';
  let typeColor = colors.primary;
  const upperType = incidentType.toUpperCase();
  if (upperType.includes('FIRE')) typeColor = '#FF3B30';
  else if (upperType.includes('POLICE')) typeColor = '#007AFF';
  else if (upperType.includes('MEDICAL') || upperType.includes('AMBULANCE')) typeColor = '#34C759';
  else if (upperType.includes('RESCUE')) typeColor = '#FF9F0A';

  // For map coordinates
  const coords = location ? [parseFloat(location.lat), parseFloat(location.lng)] : (incident?.coordinates || [33.7294, 73.0931]);

  useEffect(() => {
    if (!isActiveTracker || !incident) return;

    const socket = getSocket() || initSocket(null);
    if (!socket) return;

    const handleStatusUpdated = (data) => {
      const updatedId = data.id || data._id;
      const currentId = incident.id || incident._id;
      if (updatedId === currentId) {
        setLiveStatus(data.status);
      }
    };

    const handleLocationUpdated = (data) => {
      const updatedId = data.id || data._id || data.incidentId;
      const currentId = incident.id || incident._id;
      if (updatedId === currentId) {
        setResponderLocation(data.coordinates);
        setEta('Help is approaching');

        if (webviewRef.current) {
          webviewRef.current.injectJavaScript(`window.updateResponderLocation(${data.coordinates[0]}, ${data.coordinates[1]}); true;`);
        }
      }
    };

    socket.on('incident_update', handleStatusUpdated);
    socket.on('responderLocationUpdated', handleLocationUpdated);

    return () => {
      socket.off('incident_update', handleStatusUpdated);
      socket.off('responderLocationUpdated', handleLocationUpdated);
    };
  }, [isActiveTracker, incident]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      let mappedType = 'POLICE';
      if (service?.id === 'ambulance') mappedType = 'AMBULANCE';
      else if (service?.id === 'fire') mappedType = 'FIRE_DEPT';
      else if (service?.id === 'rescue' || service?.id === 'disaster') mappedType = 'RESCUE';

      let mappedSeverity = 'HIGH';
      if (severity?.id === 'LOW') mappedSeverity = 'LOW';
      else if (severity?.id === 'MEDIUM') mappedSeverity = 'MED';
      else if (severity?.id === 'HIGH') mappedSeverity = 'HIGH';
      else if (severity?.id === 'CRITICAL') mappedSeverity = 'CRIT';

      const payload = {
        type: mappedType,
        location: location?.title || 'Unknown Location',
        coordinates: coords,
        description: customDescription || nature?.desc || description || 'Emergency reported via Sahulat 911 Mobile App',
        mediaUri: incidentImage,
        severity: mappedSeverity,
        reporterName: user?.fullName || 'Unknown',
        reporterPhone: user?.phoneNumber || 'Unknown',
      };

      const result = await createIncident(payload);
      setIncident(result.data);
      navigation.navigate('Submitted', { incident: result.data });
    } catch (error) {
      console.error('Failed to submit incident:', error);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowCancelModal(true);
    setCancelPin('');
    cancelPinRef.current = '';
  };

  const confirmCancel = async () => {
    const pin = cancelPinRef.current?.trim() || '';
    if (pin.length < 4) {
      Alert.alert('Error', 'Please enter a 4-digit PIN.');
      return;
    }

    setCancelling(true);
    try {
      // First verify the PIN
      const pinResult = await verifySafetyPin(pin);
      if (pinResult.status !== 'success') {
        throw new Error('Invalid PIN');
      }

      const incidentId = incident?.id || incident?._id;
      if (incidentId) {
        await cancelIncident(incidentId);
      }
      setShowCancelModal(false);
      setLiveStatus('CANCELLED');
      Alert.alert('Cancelled', 'Your emergency request has been cancelled.', [
        {
          text: 'OK',
          onPress: () => {
            if (initialIncident) {
              navigation.goBack();
            } else {
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'HomeMain' }],
                })
              );
            }
          }
        }
      ]);
    } catch (error) {
      const serverMsg = error.response?.data?.message;
      
      // Only log unexpected errors
      if (!error.response || (error.response.status !== 400 && error.response.status !== 401)) {
        console.error('Cancel failed:', error);
      }
      
      if (serverMsg === 'Invalid Safety PIN' || error.message === 'Invalid PIN') {
        Alert.alert('Error', 'Invalid safety PIN. Please try again.');
      } else if (serverMsg === 'Incident is already resolved or cancelled') {
        Alert.alert('Cancelled', 'This emergency has already been cancelled or resolved.', [
          { text: 'OK', onPress: () => {
            setShowCancelModal(false);
            navigateHome();
          }}
        ]);
      } else {
        Alert.alert('Error', serverMsg || 'Failed to cancel. Please try again.');
      }
    } finally {
      setCancelling(false);
    }
  };

  const navigateHome = () => {
    if (initialIncident) {
      navigation.goBack();
    } else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'HomeMain' }],
        })
      );
    }
  };

  const renderStatusBanner = () => {
    let bannerColor = colors.accent;
    let icon = "alert-circle-outline";
    let message = "REQUESTED";
    let subMessage = "Searching for available emergency units nearby...";

    switch (liveStatus) {
      case 'REQUEST_SUBMITTED':
        bannerColor = '#FF9F0A';
        icon = "radar";
        message = "SEARCHING FOR UNITS";
        subMessage = "Your request has been submitted. Looking for available units...";
        break;
      case 'REQUEST_RECEIVED':
        bannerColor = '#FF9F0A';
        icon = "radar";
        message = "REQUEST RECEIVED";
        subMessage = "Dispatch has received your request.";
        break;
      case 'UNIT_ASSIGNED':
        bannerColor = '#34C759';
        icon = "police-badge-outline";
        message = "UNIT ASSIGNED";
        subMessage = "A rescue unit has been assigned. Help is coming.";
        break;
      case 'UNIT_DISPATCHED':
        bannerColor = '#34C759';
        icon = "police-badge-outline";
        message = "UNIT DISPATCHED";
        subMessage = "Help is on the way. Please stay calm.";
        break;
      case 'UNIT_EN_ROUTE':
        bannerColor = '#007AFF';
        icon = "truck-fast-outline";
        message = "UNIT EN ROUTE";
        subMessage = `ETA: ${eta}`;
        break;
      case 'UNIT_ARRIVED':
        bannerColor = '#FF2D20';
        icon = "map-marker-check-outline";
        message = "UNIT ARRIVED";
        subMessage = "Emergency responders are at your location.";
        break;
      case 'ASSISTANCE_IN_PROGRESS':
        bannerColor = '#007AFF';
        icon = "progress-wrench";
        message = "ASSISTANCE IN PROGRESS";
        subMessage = "Responders are providing assistance.";
        break;
      case 'REQUEST_COMPLETED':
        bannerColor = '#34C759';
        icon = "check-circle-outline";
        message = "RESOLVED";
        subMessage = "Emergency has been marked as resolved.";
        break;
      case 'CANCELLED':
        bannerColor = '#8E8E93';
        icon = "close-circle-outline";
        message = "CANCELLED";
        subMessage = "This emergency request has been cancelled.";
        break;
    }

    return (
      <Animated.View 
        entering={FadeInUp.springify().damping(15)}
        layout={Layout.springify()}
        style={[styles.statusBanner, { backgroundColor: bannerColor }]}
      >
        <MaterialCommunityIcons name={icon} size={32} color="#FFF" style={{ marginRight: 16 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: 2, letterSpacing: 1 }}>{message}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: fonts.sm }}>{subMessage}</Text>
        </View>
      </Animated.View>
    );
  };

  const getTimelineSteps = () => {
    const statuses = [
      { id: 'REQUEST_SUBMITTED', label: 'Requested' },
      { id: 'UNIT_EN_ROUTE', label: 'Assigned & En Route' },
      { id: 'UNIT_ARRIVED', label: 'Arrived' },
      { id: 'REQUEST_COMPLETED', label: 'Resolved' }
    ];

    let currentIndex = 0;
    if (liveStatus === 'UNIT_ASSIGNED' || liveStatus === 'UNIT_EN_ROUTE') currentIndex = 1;
    else if (liveStatus === 'UNIT_ARRIVED' || liveStatus === 'ASSISTANCE_IN_PROGRESS') currentIndex = 2;
    else if (liveStatus === 'REQUEST_COMPLETED' || liveStatus === 'REQUEST_CLOSED') currentIndex = 3;
    else if (liveStatus === 'CANCELLED') currentIndex = -1;

    if (liveStatus === 'CANCELLED') {
      return [
        { state: 'Requested', done: true, current: false },
        { state: 'Cancelled', done: false, current: true }
      ];
    }

    return statuses.map((status, index) => ({
      state: status.label,
      done: index < currentIndex,
      current: index === currentIndex
    }));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        {!isSOS && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
        )}
        <Text style={[styles.headerTitle, { color: typeColor, fontSize: fonts.xl, fontWeight: fonts.bold, flex: 1, textAlign: isSOS ? 'center' : 'left', marginLeft: isSOS ? 0 : spacing.sm }]}>
          {(isActiveTracker && isSOS) ? 'Live Tracking' : (isActiveTracker ? 'Review' : 'Review & Submit')}
        </Text>
        {isActiveTracker && !initialIncident && (
          <TouchableOpacity onPress={navigateHome} style={styles.iconButton}>
            <MaterialCommunityIcons name="home-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>

      {isActiveTracker && renderStatusBanner()}

      <ScrollView
        contentContainerStyle={{ paddingBottom: isActiveTracker ? insets.bottom + 24 : 60 }}
        showsVerticalScrollIndicator={false}
      >
        {!isActiveTracker && (
          <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl, marginBottom: spacing.lg }}>
            <Text style={{ color: colors.text, fontSize: 32, fontWeight: fonts.extrabold, marginBottom: spacing.xs }}>
              Review Details
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: fonts.md, lineHeight: 22 }}>
              Please confirm the emergency details before dispatching the responder.
            </Text>
          </View>
        )}

        {/* TIMELINE CARD */}
        {isActiveTracker && (
          <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md, marginTop: !isSOS ? spacing.md : 0 }}>
            <View style={[styles.cardContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }]}>
              <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 16 }}>RESPONSE TIMELINE</Text>
              
              <View style={styles.timelineContainer}>
                {getTimelineSteps().map((step, index, arr) => (
                  <View key={index} style={styles.timelineStep}>
                    <View style={styles.timelineLine}>
                      <View style={[
                        styles.timelineDot,
                        step.done ? { backgroundColor: colors.success, borderWidth: 0 } : 
                        step.current ? { backgroundColor: colors.warning, borderWidth: 2, borderColor: colors.background } : 
                        { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', borderWidth: 1, borderColor: colors.border }
                      ]}>
                        {step.done && <MaterialCommunityIcons name="check" size={10} color="#FFF" />}
                      </View>
                      {index !== arr.length - 1 && (
                        <View style={[
                          styles.timelineConnector,
                          { backgroundColor: step.done ? colors.success : colors.border }
                        ]} />
                      )}
                    </View>
                    <Text style={[
                      { color: step.done || step.current ? colors.text : colors.textMuted, flex: 1, marginTop: -2, paddingBottom: 20, fontSize: fonts.md, fontWeight: fonts.bold }
                    ]} numberOfLines={2}>
                      {step.state}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* INCIDENT CATEGORY CARD */}
        <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
          <View style={[styles.cardContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderLeftColor: typeColor, borderLeftWidth: 4 }]}>
            <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 4 }}>INCIDENT CATEGORY</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
              <MaterialCommunityIcons name={service?.icon || "alert-circle"} size={20} color={typeColor} style={{ marginRight: 8 }} />
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: fonts.bold }}>
                {nature?.label || incidentType}
              </Text>
            </View>

            {severity && (
              <>
                <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 4 }}>SEVERITY LEVEL</Text>
                <View style={{ alignSelf: 'flex-start', backgroundColor: `${severity.color}20`, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: severity.color, marginRight: 6 }} />
                  <Text style={{ color: severity.color, fontSize: fonts.xs, fontWeight: fonts.bold }}>{severity.label}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* MAP CARD */}
        <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md, marginTop: isActiveTracker ? spacing.md : 0 }}>
          <View style={[styles.cardContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1, overflow: 'hidden', padding: 0 }]}>
            <Pressable 
              style={{ width: '100%', height: isActiveTracker ? 250 : 150 }}
              onLongPress={() => setShowFullMap(true)}
              delayLongPress={200}
            >
              <View pointerEvents="none" style={{ flex: 1 }}>
                {Platform.OS === 'web' ? (
                  <iframe
                    srcDoc={getMapHTML(coords, responderLocation, isDark)}
                    style={{ width: '100%', height: '100%', border: 0 }}
                  />
                ) : (
                  <WebView
                    ref={webviewRef}
                    source={{ html: getMapHTML(coords, responderLocation, isDark) }}
                    scrollEnabled={false}
                    style={{ flex: 1, backgroundColor: colors.surface }}
                  />
                )}
              </View>
            </Pressable>

            <View style={{ padding: spacing.md }}>
              <View style={styles.cardHeader}>
                <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1 }}>LOCATION</Text>
              </View>
              <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold, marginBottom: 2 }}>
                {location?.title || incident?.location || 'Your Location'}
              </Text>
            </View>
          </View>
        </View>

        {/* INCIDENT DESCRIPTION CARD */}
        <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
          <View style={[styles.cardContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }]}>
            <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 8 }}>INCIDENT DESCRIPTION</Text>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, lineHeight: 20 }}>
              {String(nature?.desc || description || incident?.description || 'No description provided.')
                .replace(/\[USER DETAILS\]\n?/g, '')
                .replace(/undefined/g, 'N/A')
                .trim()
              }
            </Text>
            
            {/* Display the image if available and active tracker */}
            {isActiveTracker && incident?.mediaUri && (
              <View style={{ marginTop: spacing.lg }}>
                <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 8 }}>INCIDENT PHOTO</Text>
                <Pressable onLongPress={() => setShowFullImage(true)} delayLongPress={200}>
                  <Image 
                    source={{ uri: incident.mediaUri }} 
                    style={{ width: '100%', height: 200, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)' }} 
                    resizeMode="cover" 
                  />
                </Pressable>
              </View>
            )}
          </View>
        </View>


        {/* Optional Details Input */}
        {!isActiveTracker && (
          <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.xl }}>
            <View style={[styles.cardContainer, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }]}>
              <Text style={{ color: colors.textMuted, fontSize: fonts.xs, fontWeight: fonts.bold, letterSpacing: 1, marginBottom: 12 }}>ADDITIONAL DETAILS (OPTIONAL)</Text>
              
              <TextInput
                style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', color: colors.text, borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', padding: 16, minHeight: 100, textAlignVertical: 'top', fontSize: fonts.sm }}
                placeholder="Describe the situation, landmarks, or any specific help needed..."
                placeholderTextColor={colors.textMuted}
                multiline
                value={customDescription}
                onChangeText={setCustomDescription}
              />

              <TouchableOpacity 
                style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderRadius: radius.md, padding: 16, marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                onPress={pickImage}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name={incidentImage ? "image-check" : "camera-plus"} size={24} color={incidentImage ? "#34C759" : colors.textMuted} style={{ marginRight: 8 }} />
                <Text style={{ color: incidentImage ? "#34C759" : colors.textMuted, fontSize: fonts.md, fontWeight: fonts.bold }}>
                  {incidentImage ? "Image Added (Tap to change)" : "Add Incident Photo"}
                </Text>
              </TouchableOpacity>

              {incidentImage && (
                <View style={{ marginTop: spacing.md, position: 'relative' }}>
                  <Image source={{ uri: incidentImage }} style={{ width: '100%', height: 200, borderRadius: radius.md }} resizeMode="cover" />
                  <TouchableOpacity 
                    style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 20 }}
                    onPress={() => setIncidentImage(null)}
                  >
                    <MaterialCommunityIcons name="close" size={20} color="#FFF" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Submit / Action Buttons */}
        <View style={{ paddingHorizontal: spacing.xl }}>
          {!isActiveTracker ? (
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: '#D32F2F', borderRadius: radius.md, marginBottom: spacing.md }]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.8}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={{ color: '#FFF', fontSize: fonts.lg, fontWeight: fonts.bold, letterSpacing: 1 }}>
                  SUBMIT EMERGENCY
                </Text>
              )}
            </TouchableOpacity>
          ) : (
            <>
              {/* Go Home Button */}
              {!initialIncident && (
                <TouchableOpacity
                  style={[styles.submitButton, { backgroundColor: colors.surface, borderRadius: radius.md, marginBottom: spacing.md }]}
                  onPress={navigateHome}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="home" size={20} color={colors.text} style={{ marginRight: spacing.sm }} />
                  <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>
                    Go to Home
                  </Text>
                </TouchableOpacity>
              )}

              {/* Cancel Button */}
              {['REQUEST_SUBMITTED', 'REQUEST_RECEIVED'].includes(liveStatus) && (
                <TouchableOpacity
                  style={[styles.submitButton, { backgroundColor: 'transparent', borderColor: '#FF2D20', borderWidth: 2, borderRadius: radius.md, marginBottom: spacing.md }]}
                  onPress={handleCancel}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="close-circle" size={20} color="#FF2D20" style={{ marginRight: spacing.sm }} />
                  <Text style={{ color: '#FF2D20', fontSize: fonts.lg, fontWeight: fonts.bold }}>
                    Cancel Emergency Request
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

      </ScrollView>

      {/* Cross-platform Cancel PIN Modal with BlurView */}
      <Modal
        visible={showCancelModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCancelModal(false)}
      >
        <BlurView intensity={70} tint={isDark ? "dark" : "light"} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]}>
            <MaterialCommunityIcons name="shield-lock-outline" size={48} color="#FF2D20" style={{ alignSelf: 'center', marginBottom: 12 }} />
            <Text style={{ color: colors.text, fontSize: fonts.xl, fontWeight: fonts.bold, textAlign: 'center', marginBottom: 8 }}>
              Cancel Emergency?
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, textAlign: 'center', marginBottom: 20, lineHeight: 20 }}>
              Enter your 4-digit PIN to confirm cancellation. False emergencies may be subject to review.
            </Text>

            <TextInput
              style={[styles.pinInput, {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                color: colors.text,
                borderColor: colors.border,
                fontSize: 28,
              }]}
              placeholder="• • • •"
              placeholderTextColor={colors.textMuted}
              value={cancelPin}
              onChangeText={(val) => {
                setCancelPin(val);
                cancelPinRef.current = val;
              }}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              autoFocus
              textAlign="center"
            />

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', flex: 1 }]}
                onPress={() => setShowCancelModal(false)}
              >
                <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#FF2D20', flex: 1 }]}
                onPress={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>Confirm</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Full Screen Map Modal */}
      <Modal visible={showFullMap} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ height: insets.top + 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: insets.top, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
            <Text style={{ flex: 1, color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>Location Map</Text>
            <TouchableOpacity onPress={() => setShowFullMap(false)} style={{ padding: spacing.sm }}>
              <MaterialCommunityIcons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1 }}>
            {Platform.OS === 'web' ? (
              <iframe
                srcDoc={getMapHTML(coords, responderLocation, isDark)}
                style={{ width: '100%', height: '100%', border: 0 }}
              />
            ) : (
              <WebView
                source={{ html: getMapHTML(coords, responderLocation, isDark) }}
                style={{ flex: 1, backgroundColor: colors.surface }}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Full Image Modal */}
      <Modal visible={showFullImage} transparent={true} animationType="fade" onRequestClose={() => setShowFullImage(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,1)', justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity style={{ position: 'absolute', top: Math.max(40, insets.top + 10), right: 20, zIndex: 10, padding: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 }} onPress={() => setShowFullImage(false)}>
            <MaterialCommunityIcons name="close" size={24} color="white" />
          </TouchableOpacity>
          {incident?.mediaUri && (
            <Image 
              source={{ uri: incident.mediaUri }} 
              style={{ width: '100%', height: '80%' }} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { padding: 8 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressBarBg: { height: 4, borderRadius: 2 },
  progressBarFill: { height: '100%', borderRadius: 2 },
  cardContainer: { padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  changeBtn: { flexDirection: 'row', alignItems: 'center' },
  submitButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  statusBanner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, marginHorizontal: 20, borderRadius: 12, marginBottom: 20, marginTop: 10 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
  modalContent: { width: '100%', padding: 24 },
  pinInput: { height: 56, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, letterSpacing: 12, fontWeight: 'bold' },
  modalBtn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12 },
  timelineContainer: { paddingLeft: 4 },
  timelineStep: { flexDirection: 'row', minHeight: 40 },
  timelineLine: { width: 24, alignItems: 'center', marginRight: 12 },
  timelineDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  timelineConnector: { width: 2, flex: 1, marginTop: -2, marginBottom: -2, zIndex: 0 },
});

export default ConfirmationScreen;
