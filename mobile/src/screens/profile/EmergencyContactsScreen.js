import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import HeaderBar from '../../components/common/HeaderBar';
import { getInitials } from '../../utils/helpers';
import api from '../../services/api';

const EmergencyContactsScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, refreshProfile } = useAuth();

  const [contacts, setContacts] = useState(user?.emergencyContacts || []);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    relation: '',
    phoneNumber: '',
  });

  useEffect(() => {
    if (user?.emergencyContacts) {
      setContacts(user.emergencyContacts);
    }
  }, [user]);

  const openAddModal = () => {
    setEditingIndex(null);
    setFormData({ name: '', relation: '', phoneNumber: '' });
    setModalVisible(true);
  };

  const openEditModal = (index) => {
    setEditingIndex(index);
    setFormData(contacts[index]);
    setModalVisible(true);
  };

  const handleDelete = (index) => {
    Alert.alert('Delete Contact', 'Are you sure you want to remove this emergency contact?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          const newContacts = [...contacts];
          newContacts.splice(index, 1);
          await saveContactsToServer(newContacts);
        }
      }
    ]);
  };

  const handleSaveContact = async () => {
    if (!formData.name.trim() || !formData.phoneNumber.trim()) {
      Alert.alert('Validation Error', 'Name and phone number are required.');
      return;
    }

    const newContacts = [...contacts];
    if (editingIndex !== null) {
      newContacts[editingIndex] = formData;
    } else {
      newContacts.push(formData);
    }

    await saveContactsToServer(newContacts);
    setModalVisible(false);
  };

  const saveContactsToServer = async (updatedContacts) => {
    setSaving(true);
    try {
      // Need backend support for this, but we'll try PUT /auth/emergency-contacts
      // If it fails, we fall back to general updateProfile
      const response = await api.put('/auth/emergency-contacts', { contacts: updatedContacts });
      if (response.data.status === 'success') {
        setContacts(updatedContacts);
        await refreshProfile();
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.warn("Attempted custom route, falling back to updateProfile if missing");
      try {
        const { updateProfile } = require('../../services/authService');
        await updateProfile(user.id || user._id, { emergencyContacts: updatedContacts });
        setContacts(updatedContacts);
        await refreshProfile();
      } catch (err) {
        Alert.alert('Error', 'Failed to save contacts.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <HeaderBar 
        title="Emergency Contacts" 
        onBack={() => navigation.goBack()} 
        rightIcon="plus"
        onRight={openAddModal}
      />

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}>
        <View style={{ marginBottom: spacing.xl, marginTop: spacing.md }}>
          <Text style={{ color: colors.textSecondary, fontSize: fonts.md, lineHeight: 22 }}>
            These contacts will be automatically notified via SMS when you trigger an SOS Emergency or Safe Journey panic alert.
          </Text>
        </View>

        {saving && !modalVisible ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
        ) : contacts.length > 0 ? (
          contacts.map((contact, index) => (
            <View key={index} style={[styles.contactCard, { backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border }]}>
              <View style={[styles.contactInitials, { backgroundColor: colors.accent }]}>
                <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>{getInitials(contact.name)}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>{contact.name}</Text>
                <Text style={{ color: colors.textMuted, fontSize: fonts.sm, marginTop: 2 }}>{contact.relation} • {contact.phoneNumber}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity style={[styles.iconButton, { backgroundColor: 'rgba(255,255,255,0.05)' }]} onPress={() => openEditModal(index)}>
                  <MaterialCommunityIcons name="pencil" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.iconButton, { backgroundColor: 'rgba(255, 59, 48, 0.1)' }]} onPress={() => handleDelete(index)}>
                  <MaterialCommunityIcons name="delete-outline" size={18} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <MaterialCommunityIcons name="account-group-outline" size={64} color={colors.border} />
            <Text style={{ color: colors.textMuted, fontSize: fonts.md, marginTop: spacing.md }}>No emergency contacts added yet.</Text>
            <TouchableOpacity 
              style={[styles.addButton, { backgroundColor: colors.primary, borderRadius: radius.md, marginTop: spacing.lg }]}
              onPress={openAddModal}
            >
              <Text style={{ color: '#FFF', fontWeight: fonts.bold }}>Add Contact</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface, borderRadius: radius.xl, paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>
                {editingIndex !== null ? 'Edit Contact' : 'Add Contact'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.textMuted, fontSize: fonts.xs }]}>NAME</Text>
              <TextInput
                style={[styles.input, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: colors.text, borderColor: colors.border, borderRadius: radius.md }]}
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                placeholder="Jane Doe"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.textMuted, fontSize: fonts.xs }]}>RELATION</Text>
              <TextInput
                style={[styles.input, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: colors.text, borderColor: colors.border, borderRadius: radius.md }]}
                value={formData.relation}
                onChangeText={(text) => setFormData({...formData, relation: text})}
                placeholder="e.g. Sister, Friend, Father"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: colors.textMuted, fontSize: fonts.xs }]}>PHONE NUMBER</Text>
              <TextInput
                style={[styles.input, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: colors.text, borderColor: colors.border, borderRadius: radius.md }]}
                value={formData.phoneNumber}
                onChangeText={(text) => setFormData({...formData, phoneNumber: text})}
                placeholder="+92 3XX XXXXXXX"
                keyboardType="phone-pad"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, { backgroundColor: colors.primary, borderRadius: radius.md }]}
              onPress={handleSaveContact}
              disabled={saving}
            >
              {saving ? <ActivityIndicator color="#FFF" /> : <Text style={{ color: '#FFF', fontSize: fonts.md, fontWeight: fonts.bold }}>Save Contact</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  contactCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderWidth: 1, marginBottom: 12 },
  contactInitials: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  addButton: { paddingHorizontal: 24, paddingVertical: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  inputContainer: { marginBottom: 16 },
  label: { fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  input: { height: 50, paddingHorizontal: 16, borderWidth: 1 },
  saveButton: { padding: 16, alignItems: 'center', marginTop: 16 },
});

export default EmergencyContactsScreen;
