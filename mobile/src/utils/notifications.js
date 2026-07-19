import { Platform, DeviceEventEmitter } from 'react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

// Flag to check if we are in Expo Go (NOT standalone APK)
// appOwnership === 'expo' means Expo Go; standalone APK will be 'standalone' or undefined
const isExpoGo = Constants.appOwnership === 'expo';

let Notifications = null;

if (!isExpoGo) {
  try {
    Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch (e) {
    console.warn('Expo Notifications not available');
  }
}

export const sendLocalNotification = async (title, body, data = {}) => {
  if (isExpoGo || !Notifications) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    DeviceEventEmitter.emit('showInAppNotification', { title, body, data });
    return;
  }
  
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: null,
    });
  } catch (e) {
    console.log('Failed to schedule notification:', e);
  }
};

export const requestNotificationPermissions = async () => {
  if (isExpoGo || !Notifications) return true; // Pretend we have permission for in-app

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === 'granted';
  } catch (e) {
    console.warn('Failed to request notification permissions', e);
    return false;
  }
};
