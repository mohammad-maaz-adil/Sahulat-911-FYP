// ============================================
// Sahulat 911 - Personnel History Screen
// Shows completed or past missions for a personnel.
// ============================================

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GlassCard from '../../components/common/GlassCard';
import HeaderBar from '../../components/common/HeaderBar';
import api from '../../services/api';

const PersonnelHistoryScreen = ({ navigation }) => {
  const { colors, fonts, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      // Backend: fetches incidents specifically assigned to this user that are resolved/closed.
      const res = await api.get('/incidents/personnel/history');
      if (res.data?.status === 'success') {
          setIncidents(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const renderItem = ({ item }) => {
    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.typeText, { color: colors.text }]}>{item.type || 'Mission'}</Text>
          <Text style={[styles.statusText, { color: colors.success }]}>RESOLVED</Text>
        </View>
        <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={2}>
            {item.location}
        </Text>
        <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {new Date(item.timestamp).toLocaleString()}
        </Text>
      </GlassCard>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.primary }]}>Mission History</Text>
        </View>
        
        {loading ? (
            <View style={styles.center}>
                <ActivityIndicator color={colors.primary} size="large" />
            </View>
        ) : incidents.length === 0 ? (
            <View style={styles.center}>
                <MaterialCommunityIcons name="clipboard-check-outline" size={64} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No completed missions found.</Text>
            </View>
        ) : (
            <FlatList
                data={incidents}
                keyExtractor={item => item.id || item._id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            />
        )}
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 20, paddingBottom: 10 },
    headerTitle: { fontSize: 28, fontWeight: 'bold' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { marginTop: 16, fontSize: 16 },
    listContent: { padding: 20, paddingBottom: 100 },
    card: { padding: 16, marginBottom: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    typeText: { fontSize: 16, fontWeight: 'bold' },
    statusText: { fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },
    locationText: { fontSize: 14, marginBottom: 8 },
    dateText: { fontSize: 12 }
});

export default PersonnelHistoryScreen;
