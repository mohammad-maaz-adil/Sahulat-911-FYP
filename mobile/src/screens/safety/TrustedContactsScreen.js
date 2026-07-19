// ============================================
// Sahulat 911 - Trusted Contacts Screen
// Manage contacts for emergency SMS
// ============================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { useTheme } from '../../context/ThemeContext';
import { getTrustedContacts, removeTrustedContact, saveTrustedContact } from '../../services/safetyService';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import FormInput from '../../components/inputs/FormInput';

const TrustedContactsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add new contact state
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    setIsLoading(true);
    const data = await getTrustedContacts();
    setContacts(data);
    setIsLoading(false);
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this trusted contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            const updated = await removeTrustedContact(id);
            setContacts(updated);
          }
        }
      ]
    );
  };

  const validate = () => {
    const newErrors = {};
    if (!newName.trim()) newErrors.name = 'Name is required';
    if (!newPhone.trim()) newErrors.phone = 'Phone number is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveContact = async () => {
    if (!validate()) return;
    
    setIsLoading(true);
    const updated = await saveTrustedContact({
      fullName: newName.trim(),
      phoneNumber: newPhone.trim()
    });
    setContacts(updated);
    
    // Reset form
    setNewName('');
    setNewPhone('');
    setIsAdding(false);
    setIsLoading(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <LoadingOverlay visible={isLoading} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Trusted Contacts</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          These contacts will receive an SMS with your live location if you trigger a panic alert or your Safe Journey timer expires.
        </Text>

        {isAdding ? (
          <View style={[styles.addForm, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>Add New Contact</Text>
            
            <FormInput
              label="Contact Name"
              icon="account"
              value={newName}
              onChangeText={(text) => {
                setNewName(text);
                if (errors.name) setErrors({...errors, name: null});
              }}
              placeholder="e.g. John Doe"
              error={errors.name}
            />
            
            <FormInput
              label="Phone Number"
              icon="phone"
              value={newPhone}
              onChangeText={(text) => {
                setNewPhone(text);
                if (errors.phone) setErrors({...errors, phone: null});
              }}
              placeholder="e.g. +92 300 1234567"
              error={errors.phone}
              keyboardType="phone-pad"
            />
            
            <View style={styles.formButtons}>
              <TouchableOpacity 
                style={styles.cancelBtn}
                onPress={() => setIsAdding(false)}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.saveBtn, { backgroundColor: colors.accent }]}
                onPress={handleSaveContact}
              >
                <Text style={[styles.saveBtnText, { color: colors.textInverse }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.addContactBtn}
            onPress={() => setIsAdding(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus-circle" size={24} color={colors.accent} />
            <Text style={[styles.addContactText, { color: colors.accent }]}>Add Trusted Contact</Text>
          </TouchableOpacity>
        )}

        <View style={styles.listContainer}>
          {contacts.length === 0 && !isAdding ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="account-search" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No trusted contacts added yet.</Text>
            </View>
          ) : (
            contacts.map((contact) => (
              <View key={contact.id} style={[styles.contactCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.contactAvatar, { backgroundColor: colors.primaryLight || 'rgba(255,154,154,0.1)' }]}>
                  <Text style={[styles.avatarText, { color: colors.accent }]}>
                    {contact.fullName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                
                <View style={styles.contactInfo}>
                  <Text style={[styles.contactName, { color: colors.text }]}>{contact.fullName}</Text>
                  <Text style={[styles.contactPhone, { color: colors.textSecondary }]}>{contact.phoneNumber}</Text>
                </View>
                
                <TouchableOpacity 
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(contact.id)}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.error} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: 40,
  },
  infoText: {
    fontSize: FONTS.md,
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  addContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 212, 170, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.3)',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  addContactText: {
    fontSize: FONTS.md,
    fontWeight: FONTS.bold,
  },
  addForm: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    marginBottom: SPACING.xl,
  },
  formTitle: {
    fontSize: FONTS.lg,
    fontWeight: FONTS.bold,
    marginBottom: SPACING.lg,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  cancelBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
  },
  cancelBtnText: {
    fontSize: FONTS.md,
    fontWeight: FONTS.medium,
  },
  saveBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
  },
  saveBtnText: {
    fontSize: FONTS.md,
    fontWeight: FONTS.bold,
  },
  listContainer: {
    gap: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: FONTS.md,
    marginTop: SPACING.md,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
  },
  contactAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    fontSize: FONTS.xl,
    fontWeight: FONTS.bold,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: FONTS.md,
    fontWeight: FONTS.semibold,
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: FONTS.sm,
  },
  deleteBtn: {
    padding: SPACING.sm,
  },
});

export default TrustedContactsScreen;
