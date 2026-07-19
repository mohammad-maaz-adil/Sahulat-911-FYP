// ============================================
// Sahulat 911 - Safety Service
// Manages Safe Journey Mode, PINs, and SOS
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from '../utils/storage';
import * as SMS from 'expo-sms';
import { getCurrentLocation } from '../utils/location';
import { createIncident } from './incidentService';

const PIN_KEY = 'SAHULAT_SAFETY_PIN';
const TRUSTED_CONTACTS_KEY = 'SAHULAT_TRUSTED_CONTACTS';

// ---- PIN Management ----
export const hasSafetyPIN = async () => {
  try {
    const pin = await SecureStore.getItemAsync(PIN_KEY);
    return !!pin;
  } catch {
    return false;
  }
};

export const setSafetyPIN = async (pin) => {
  try {
    await SecureStore.setItemAsync(PIN_KEY, pin);
    return true;
  } catch {
    return false;
  }
};

export const verifySafetyPIN = async (inputPin) => {
  try {
    const pin = await SecureStore.getItemAsync(PIN_KEY);
    return pin === inputPin;
  } catch {
    return false;
  }
};

// ---- Trusted Contacts Management ----
export const getTrustedContacts = async () => {
  try {
    const contacts = await AsyncStorage.getItem(TRUSTED_CONTACTS_KEY);
    return contacts ? JSON.parse(contacts) : [];
  } catch {
    return [];
  }
};

export const saveTrustedContact = async (contact) => {
  try {
    const contacts = await getTrustedContacts();
    const newContacts = [...contacts, { id: Date.now().toString(), ...contact }];
    await AsyncStorage.setItem(TRUSTED_CONTACTS_KEY, JSON.stringify(newContacts));
    return newContacts;
  } catch {
    return [];
  }
};

export const removeTrustedContact = async (id) => {
  try {
    const contacts = await getTrustedContacts();
    const newContacts = contacts.filter((c) => c.id !== id);
    await AsyncStorage.setItem(TRUSTED_CONTACTS_KEY, JSON.stringify(newContacts));
    return newContacts;
  } catch {
    return [];
  }
};

// ---- Emergency Escalation ----
export const triggerSafetyAlert = async (user, reason = 'Safe Journey timer expired') => {
  try {
    // 1. Get Location
    const location = await getCurrentLocation();

    // 2. Create Incident via API
    const incRes = await createIncident({
      type: 'POLICE',
      severity: 'CRIT',
      reporterName: user?.fullName || 'Unknown User',
      reporterPhone: user?.phoneNumber || 'Unknown Phone',
      location: location?.address || 'Unknown Location',
      coordinates: location?.coordinates || [24.8607, 67.0011],
      description: `🚨 WOMEN SAFETY ALERT: ${reason}. Automated trigger from Sahulat 911 Mobile.`,
    });

    // 3. Send SMS to Trusted Contacts
    const isAvailable = await SMS.isAvailableAsync();
    if (isAvailable) {
      const contacts = await getTrustedContacts();
      if (contacts.length > 0) {
        const phoneNumbers = contacts.map(c => c.phoneNumber);
        const mapLink = `https://maps.google.com/?q=${location?.coordinates[0]},${location?.coordinates[1]}`;
        const message = `🚨 EMERGENCY: ${user?.fullName} needs help! Reason: ${reason}. Last known location: ${location?.address} | View on Map: ${mapLink} (Sent via Sahulat 911)`;

        // This will open the device's SMS app pre-filled
        await SMS.sendSMSAsync(phoneNumbers, message);
      }
    }

    const newIncidentId = incRes?.data?.data?._id || incRes?.data?._id;
    return { success: true, incidentId: newIncidentId };
  } catch (error) {
    console.error("Safety Alert Error:", error);
    return { success: false, error };
  }
};
