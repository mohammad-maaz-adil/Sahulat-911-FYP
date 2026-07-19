import React, { useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

const SEVERITY_LEVELS = [
  { id: 'LOW', label: 'Low', desc: 'Non-urgent situation. Requires attention but no immediate danger to life or property.', icon: 'information-outline', color: '#FFD60A', barWidth: '25%' },
  { id: 'MEDIUM', label: 'Medium', desc: 'Potential risk. Situation could escalate if not addressed soon. Elevated caution required.', icon: 'alert-outline', color: '#FF9F0A', barWidth: '50%' },
  { id: 'HIGH', label: 'High', desc: 'Urgent situation. Significant risk to property or safety. Rapid response needed.', icon: 'alert-circle', color: '#FF453A', barWidth: '75%' },
  { id: 'CRITICAL', label: 'Critical', desc: 'Immediate threat to life or major disaster. Requires instant emergency intervention.', icon: 'multiplication', color: '#FF3B30', barWidth: '100%' },
];

const SeverityScreen = ({ navigation, route }) => {
  const { service, nature } = route.params || {};
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [selectedSeverity, setSelectedSeverity] = useState(null);

  useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      navigation.getParent()?.setOptions({ tabBarStyle: undefined });
    };
  }, [navigation]);

  const handleContinue = () => {
    if (selectedSeverity) {
      navigation.navigate('Location', { service, nature, severity: selectedSeverity });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, marginLeft: -8 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('HomeMain')} style={{ padding: 8, marginRight: -8 }}>
          <MaterialCommunityIcons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.xl }}>
        <Text style={{ color: colors.text, fontSize: 36, fontWeight: fonts.extrabold, marginBottom: spacing.xs, letterSpacing: -1 }}>
          Assess Severity
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: fonts.md, lineHeight: 22 }}>
          Select the current threat level of the situation.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {SEVERITY_LEVELS.map((level) => (
          <TouchableOpacity
            key={level.id}
            style={[
              styles.card,
              {
                backgroundColor: selectedSeverity?.id === level.id ? `${level.color}15` : colors.surface,
                borderColor: selectedSeverity?.id === level.id ? level.color : 'rgba(255,255,255,0.05)',
                borderWidth: 1,
                borderRadius: radius.lg,
                marginBottom: spacing.md,
                shadowColor: selectedSeverity?.id === level.id ? level.color : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: selectedSeverity?.id === level.id ? 0.3 : 0,
                shadowRadius: 10,
                elevation: selectedSeverity?.id === level.id ? 5 : 0,
              }
            ]}
            onPress={() => setSelectedSeverity(level)}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
              <View style={[styles.iconBox, { borderColor: level.color, borderWidth: 1 }]}>
                <MaterialCommunityIcons name={level.icon} size={16} color={level.color} />
              </View>
            </View>
            
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: fonts.bold, marginBottom: 8 }}>
              {level.label}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, lineHeight: 20, marginBottom: spacing.lg }}>
              {level.desc}
            </Text>
            
            {/* Progress Bar styling */}
            <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, width: '100%', overflow: 'hidden' }}>
              <View style={{ height: '100%', backgroundColor: level.color, width: level.barWidth, borderRadius: 2 }} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, paddingBottom: insets.bottom || spacing.lg }]}>
        <TouchableOpacity 
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color={colors.text} style={{ marginRight: 8 }} />
          <Text style={{ color: colors.text, fontSize: fonts.md, fontWeight: fonts.bold }}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.continueBtn, { backgroundColor: selectedSeverity ? '#FF2D20' : colors.surface, opacity: selectedSeverity ? 1 : 0.5 }]}
          onPress={handleContinue}
          disabled={!selectedSeverity}
        >
          <Text style={{ color: selectedSeverity ? '#FFF' : colors.textMuted, fontSize: fonts.md, fontWeight: fonts.bold, marginRight: 8 }}>Continue</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color={selectedSeverity ? '#FFF' : colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { padding: 20 },
  iconBox: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bottomBar: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    flexDirection: 'row', 
    paddingHorizontal: 20, 
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    gap: 12,
  },
  backBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  continueBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
});

export default SeverityScreen;
