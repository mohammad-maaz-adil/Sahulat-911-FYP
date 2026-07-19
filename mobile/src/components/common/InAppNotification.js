import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DeviceEventEmitter } from 'react-native';

const { width } = Dimensions.get('window');

const InAppNotification = () => {
  const [notification, setNotification] = useState(null);
  const [translateY] = useState(new Animated.Value(-150));

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('showInAppNotification', (data) => {
      setNotification(data);
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(4000),
        Animated.timing(translateY, {
          toValue: -150,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start(() => setNotification(null));
    });

    return () => subscription.remove();
  }, [translateY]);

  if (!notification) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <TouchableOpacity style={styles.content} activeOpacity={0.9} onPress={() => {
        Animated.timing(translateY, { toValue: -150, duration: 200, useNativeDriver: true }).start();
      }}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="bell-ring" size={24} color="#FFF" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.body}>{notification.body}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 99999,
  },
  content: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  body: {
    color: '#A0A0A0',
    fontSize: 14,
  },
});

export default InAppNotification;
