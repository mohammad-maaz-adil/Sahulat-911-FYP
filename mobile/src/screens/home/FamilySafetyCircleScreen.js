// ============================================
// Sahulat 911 - Family Safety Circle
// Share location and status with trusted family
// Matches new design system
// ============================================

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { getInitials } from '../../utils/helpers';
import HeaderBar from '../../components/common/HeaderBar';

const FamilySafetyCircleScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius, shadows, isDark } = useTheme();
  const [members, setMembers] = useState([
    { id: '1', name: 'Sarah (Sister)', status: 'Safe at Home', lastSeen: '10 mins ago', color: colors.success },
    { id: '2', name: 'Dad', status: 'Traveling', lastSeen: 'Just now', color: colors.info },
  ]);

  const handleInvite = () => {
    Alert.alert('Invite Member', 'Sharing link generated. Choose an app to share.');
  };

  const renderItem = ({ item }) => (
    <View style={{
      backgroundColor: isDark ? 'rgba(30, 25, 25, 0.6)' : 'rgba(255, 255, 255, 0.85)',
      borderRadius: radius.lg,
      padding: spacing.md,
      marginBottom: spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
      ...shadows.sm
    }}>
      <View style={{
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
        alignItems: 'center', justifyContent: 'center', marginRight: spacing.md
      }}>
        <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>{getInitials(item.name)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.semibold, marginBottom: 2 }}>{item.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, marginRight: 6, backgroundColor: item.color }} />
          <Text style={{ color: colors.textSecondary, fontSize: fonts.sm }}>{item.status}</Text>
        </View>
        <Text style={{ color: colors.textMuted, fontSize: fonts.xs }}>Last seen: {item.lastSeen}</Text>
      </View>
      <TouchableOpacity style={{ padding: spacing.sm }}>
        <MaterialCommunityIcons name="message-text-outline" size={24} color={colors.accent} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HeaderBar
        title="Family Circle"
        onBack={() => navigation.goBack()}
        rightIcon="account-plus"
        onRight={handleInvite}
      />

      {/* Map Placeholder */}
      <View style={{
        height: 200,
        backgroundColor: isDark ? 'rgba(30, 25, 25, 0.6)' : 'rgba(255, 255, 255, 0.85)',
        marginHorizontal: spacing.xl,
        borderRadius: radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
        marginBottom: spacing.xl,
        marginTop: spacing.md,
      }}>
        <MaterialCommunityIcons name="map-marker-radius" size={48} color={colors.accent} />
        <Text style={{ color: colors.textSecondary, marginTop: spacing.sm, fontSize: fonts.md }}>Live Family Map (Premium Feature)</Text>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold }}>Circle Members</Text>
        <Text style={{ color: colors.accent, fontSize: fonts.sm, fontWeight: fonts.medium }}>{members.length} Active</Text>
      </View>

      <FlatList
        data={members}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default FamilySafetyCircleScreen;
