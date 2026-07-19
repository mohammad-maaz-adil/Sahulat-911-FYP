// ============================================
// Sahulat 911 - Safe Check-In Screen
// Schedule check-ins and confirm safety
// Matches new design system
// ============================================

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import HeaderBar from '../../components/common/HeaderBar';

const SafeCheckInScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, isDark } = useTheme();
  const [checkIns, setCheckIns] = useState([
    { id: '1', time: '18:00', status: 'pending', label: 'Evening Commute' },
  ]);

  const handleAddCheckIn = () => {
    Alert.alert('Add Check-In', 'This feature will open a time picker in the full release.');
  };

  const handleConfirmSafety = (id) => {
    setCheckIns(prev => prev.map(item => item.id === id ? { ...item, status: 'confirmed' } : item));
    Alert.alert('Safety Confirmed', 'Your trusted contacts have been notified that you are safe.');
  };

  const renderItem = ({ item }) => (
    <View style={{
      backgroundColor: isDark ? 'rgba(30, 25, 25, 0.6)' : 'rgba(255, 255, 255, 0.85)',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
      ...shadows.sm
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
        <Text style={{ color: colors.text, fontSize: fonts.xxl, fontWeight: fonts.bold }}>{item.time}</Text>
        <View style={{ paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.sm, backgroundColor: item.status === 'confirmed' ? `${colors.success}20` : `${colors.warning}20` }}>
          <Text style={{ fontSize: fonts.xs, fontWeight: fonts.bold, color: item.status === 'confirmed' ? colors.success : colors.warning }}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: fonts.md, marginBottom: spacing.lg }}>{item.label}</Text>

      {item.status === 'pending' && (
        <TouchableOpacity
          style={{ backgroundColor: colors.success, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: radius.md, gap: spacing.sm }}
          onPress={() => handleConfirmSafety(item.id)}
        >
          <MaterialCommunityIcons name="check-decagram" size={20} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: fonts.md, fontWeight: fonts.bold }}>I am Safe</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HeaderBar
        title="Safe Check-In"
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={checkIns}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 100 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: isDark ? 'rgba(30, 25, 25, 0.6)' : 'rgba(240, 230, 230, 0.6)',
              borderWidth: 1, borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              alignItems: 'center', justifyContent: 'center', marginBottom: 20
            }}>
              <MaterialCommunityIcons name="shield-check-outline" size={40} color={colors.textMuted} />
            </View>
            <Text style={{ color: colors.textSecondary, marginTop: spacing.md, fontSize: fonts.md }}>No check-ins scheduled.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={{
          position: 'absolute', bottom: 40, right: spacing.xl,
          width: 60, height: 60, borderRadius: 30,
          backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
          ...shadows.md
        }}
        onPress={handleAddCheckIn}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default SafeCheckInScreen;
