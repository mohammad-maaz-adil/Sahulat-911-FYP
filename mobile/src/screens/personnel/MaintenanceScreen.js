import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const MaintenanceScreen = () => {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="tools" size={80} color={colors.error || '#FF3B30'} />
          <MaterialCommunityIcons name="lock" size={30} color={colors.text} style={styles.lockIcon} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Maintenance Mode</Text>
        
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Maintenance mode activated by admin.
        </Text>
        
        <View style={styles.alertBox}>
          <MaterialCommunityIcons name="information" size={20} color={colors.accent} />
          <Text style={[styles.alertText, { color: colors.text }]}>
            Please wait until you are back active again. Your activities are frozen.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 24,
    alignItems: 'center',
    width: width * 0.9,
    maxWidth: 400,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    width: 100,
  },
  lockIcon: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#121212',
    borderRadius: 15,
    padding: 2,
    overflow: 'hidden',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    fontWeight: '500',
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  alertText: {
    marginLeft: 12,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default MaintenanceScreen;
