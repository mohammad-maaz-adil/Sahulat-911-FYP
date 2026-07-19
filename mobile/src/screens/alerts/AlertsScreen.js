// ============================================
// Sahulat 911 - Alerts Screen
// Notifications & emergency broadcasts hub
// Matches exact design #1
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import NetworkBanner from '../../components/common/NetworkBanner';
import { getMyNotifications, markRead, markAllRead } from '../../services/notificationService';

const AlertsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const { user } = useAuth();
  
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await getMyNotifications();
      if (res && res.data) {
        // Group by TODAY and EARLIER
        const today = [];
        const earlier = [];
        
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

        res.data.forEach(notif => {
          // Hide old fleet/admin broadcast messages from citizens
          if (user?.role === 'CITIZEN' && (notif.type === 'DISASTER' || notif.type === 'EMERGENCY' || notif.title === 'Broadcast Message')) {
            return;
          }

          const notifTime = new Date(notif.timestamp).getTime();
          const isToday = notifTime >= startOfToday;
          
          let icon = 'bell';
          let typeStr = 'info';
          if (notif.type === 'EMERGENCY' || notif.type === 'ALERT') { typeStr = 'danger'; icon = 'alert'; }
          else if (notif.type === 'UPDATE') { typeStr = 'info'; icon = 'information-variant'; }
          else if (notif.type === 'SYSTEM') { typeStr = 'neutral'; icon = 'cog'; }
          else if (notif.type === 'RESOLVED') { typeStr = 'warning'; icon = 'check-circle'; }

          const item = {
            id: notif._id || notif.id,
            type: typeStr,
            icon: icon,
            title: notif.title,
            message: notif.message,
            time: new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dateStr: new Date(notif.timestamp).toLocaleDateString(),
            isRead: notif.read,
          };

          if (isToday) today.push(item);
          else earlier.push(item);
        });

        const newSections = [];
        if (today.length > 0) newSections.push({ title: 'TODAY', data: today });
        if (earlier.length > 0) newSections.push({ title: 'EARLIER', data: earlier });
        
        setSections(newSections);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    } else {
      setLoading(false);
    }
  }, [user]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  const handleNotificationPress = async (id, isRead, message) => {
    if (!isRead) {
      try {
        await markRead(id);
        fetchNotifications();
      } catch (error) {
        console.error('Failed to mark as read', error);
      }
    }
    
    // Parse Incident ID from message text and navigate to History
    if (message) {
      const match = message.match(/(INC-\d+)/);
      if (match) {
        // We pass the INC- ID to the history/reports screen so the user can easily find it
        navigation.navigate('Reports', { 
          screen: 'HistoryMain',
          params: { search: match[1] }
        });
      }
    }
  };

  const renderItem = useCallback(
    ({ item }) => {
      const typeColors = {
        danger: colors.error,
        info: colors.info,
        warning: colors.warning,
        neutral: colors.textMuted,
      };
      const alertColor = typeColors[item.type] || colors.textSecondary;

      return (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleNotificationPress(item.id, item.isRead, item.message)}
          style={[
            styles.alertCard,
            {
              backgroundColor: item.isRead ? colors.background : colors.surface,
              borderColor: 'transparent',
              borderRadius: radius.md,
              padding: spacing.lg,
              borderLeftWidth: 4,
              borderLeftColor: alertColor,
              opacity: item.isRead ? 0.6 : 1,
            },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View
              style={[
                styles.alertIcon,
                {
                  backgroundColor: alertColor,
                  borderRadius: radius.round,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={20}
                color="#FFFFFF"
              />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: fonts.md,
                    fontWeight: fonts.bold,
                    flex: 1,
                    marginRight: 8,
                  }}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontSize: fonts.xs,
                    marginTop: 2,
                  }}
                >
                  {item.time}
                </Text>
              </View>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: fonts.sm,
                  lineHeight: 20,
                }}
                numberOfLines={2}
              >
                {item.message}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [colors, fonts, spacing, radius]
  );

  const renderSectionHeader = ({ section: { title } }) => (
    <Text
      style={[
        styles.sectionHeader,
        {
          color: colors.textMuted,
          fontSize: fonts.xs,
          fontWeight: fonts.bold,
          letterSpacing: 1,
          marginTop: spacing.lg,
          marginBottom: spacing.sm,
        },
      ]}
    >
      {title}
    </Text>
  );

  const renderEmptyState = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 150 }}>
        <MaterialCommunityIcons name="bell-off-outline" size={80} color={colors.border} />
        <Text style={{ color: colors.textMuted, fontSize: fonts.lg, marginTop: spacing.md }}>No notifications yet</Text>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <NetworkBanner />

      {/* Header matching exact design */}
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.md,
          },
        ]}
      >
        <View style={styles.headerLeft} />
        
        <Text style={styles.headerTitleContainer}>
          <Text
            style={{
              color: colors.text,
              fontSize: fonts.xl,
              fontWeight: fonts.extrabold,
              letterSpacing: -0.5,
            }}
          >
            Sahulat{' '}
          </Text>
          <Text
            style={{
              color: colors.textRose,
              fontSize: fonts.xl,
              fontWeight: fonts.extrabold,
              letterSpacing: -0.5,
            }}
          >
            911
          </Text>
        </Text>

        <TouchableOpacity style={styles.headerRight} activeOpacity={0.7} onPress={handleMarkAllRead}>
          <Text
            style={{
              color: colors.textRose,
              fontSize: fonts.sm,
              fontWeight: fonts.medium,
            }}
          >
            Mark all read
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 50 }} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={[
            styles.listContent,
            { paddingHorizontal: spacing.lg, paddingBottom: 120 + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
        />
      )}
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
  },
  headerLeft: {
    flex: 1,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flex: 2,
    textAlign: 'center',
  },
  headerRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  listContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    textTransform: 'uppercase',
  },
  alertCard: {
    marginBottom: 12,
  },
  alertIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AlertsScreen;
