import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

const FakeCallScreen = ({ onEndCall }) => {
  useEffect(() => {
    // Vibrate repeatedly to simulate ringing
    const vibrateInterval = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 1000);
    return () => clearInterval(vibrateInterval);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.callerName}>Dad</Text>
        <Text style={styles.callerType}>Mobile</Text>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.iconButton}>
            <MaterialCommunityIcons name="clock-outline" size={28} color="#FFF" />
            <Text style={styles.iconText}>Remind Me</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <MaterialCommunityIcons name="message-text" size={28} color="#FFF" />
            <Text style={styles.iconText}>Message</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.callButtons}>
          <TouchableOpacity style={styles.declineButton} onPress={onEndCall}>
            <MaterialCommunityIcons name="phone-hangup" size={32} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.acceptButton} onPress={onEndCall}>
            <MaterialCommunityIcons name="phone" size={32} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
    zIndex: 999,
    justifyContent: 'space-between',
    paddingBottom: 60,
    paddingTop: 80,
  },
  header: {
    alignItems: 'center',
  },
  callerName: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: '300',
  },
  callerType: {
    color: '#8E8E93',
    fontSize: 20,
    marginTop: 8,
  },
  actions: {
    width: '100%',
    paddingHorizontal: 40,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 60,
  },
  iconButton: {
    alignItems: 'center',
  },
  iconText: {
    color: '#FFF',
    marginTop: 8,
    fontSize: 14,
  },
  callButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  declineButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FakeCallScreen;
