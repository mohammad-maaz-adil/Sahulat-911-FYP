import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

const SirenModule = ({ onStopSiren }) => {
  const [isRed, setIsRed] = useState(true);

  useEffect(() => {
    const flashInterval = setInterval(() => {
      setIsRed((prev) => !prev);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 200);

    return () => clearInterval(flashInterval);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: isRed ? '#FF0000' : '#0000FF' }]}>
      <MaterialCommunityIcons name="bullhorn" size={120} color="#FFF" style={styles.icon} />
      <Text style={styles.text}>PANIC SIREN ACTIVE</Text>
      
      <TouchableOpacity style={styles.stopButton} onPress={onStopSiren}>
        <Text style={styles.stopText}>STOP SIREN</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    marginBottom: 20,
  },
  text: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 60,
  },
  stopButton: {
    backgroundColor: '#FFF',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
  },
  stopText: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default SirenModule;
