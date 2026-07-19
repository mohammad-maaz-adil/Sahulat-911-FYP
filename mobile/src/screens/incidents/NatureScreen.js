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

const NATURES = {
  ambulance: [
    { id: 'cardiac', label: 'Cardiac Arrest / Chest Pain', desc: 'Heart attack symptoms, unconsciousness.', icon: 'heart-pulse', priority: 'CRITICAL' },
    { id: 'trauma', label: 'Severe Trauma / Bleeding', desc: 'Major accident, deep cuts, severe blood loss.', icon: 'bandage', priority: 'CRITICAL' },
    { id: 'breathing', label: 'Breathing Difficulty', desc: 'Asthma attack, choking, allergic reaction.', icon: 'lungs', priority: 'HIGH' },
    { id: 'other_med', label: 'Other Medical Issue', desc: 'General illness, minor injuries, etc.', icon: 'medical-bag', priority: 'MEDIUM' },
  ],
  police: [
    { id: 'assault', label: 'Assault / Violence', desc: 'Physical altercation, domestic violence, or threat of immediate harm.', icon: 'hand-back-right', priority: 'HIGH PRIORITY' },
    { id: 'robbery', label: 'Robbery / Theft', desc: 'Active burglary, mugging, or theft in progress.', icon: 'run', priority: 'HIGH PRIORITY' },
    { id: 'suspicious', label: 'Suspicious Activity', desc: 'Suspicious person, vehicle, or trespassing.', icon: 'eye', priority: 'MEDIUM' },
    { id: 'accident', label: 'Traffic Accident', desc: 'Car crash requiring police presence.', icon: 'car-emergency', priority: 'HIGH' },
  ],
  fire: [
    { id: 'building_fire', label: 'Building Fire', desc: 'House, office, or warehouse on fire.', icon: 'home-flood', priority: 'CRITICAL' },
    { id: 'vehicle_fire', label: 'Vehicle Fire', desc: 'Car or truck on fire on the road.', icon: 'car', priority: 'HIGH' },
    { id: 'gas_leak', label: 'Gas Leak / Explosion', desc: 'Smell of gas, immediate explosion threat.', icon: 'gas-cylinder', priority: 'CRITICAL' },
  ],
  rescue: [
    { id: 'trapped', label: 'Trapped Person(s)', desc: 'Building collapse, elevator stuck, confined space.', icon: 'account-alert', priority: 'CRITICAL' },
    { id: 'drowning', label: 'Water Rescue / Drowning', desc: 'Person drowning or trapped in flood water.', icon: 'lifebuoy', priority: 'CRITICAL' },
    { id: 'animal', label: 'Animal Rescue', desc: 'Dangerous animal or pet in distress.', icon: 'paw', priority: 'LOW' },
  ],
  disaster: [
    { id: 'flood', label: 'Severe Flooding', desc: 'Water levels rising rapidly, trapping people.', icon: 'home-flood', priority: 'HIGH' },
    { id: 'earthquake', label: 'Earthquake Damage', desc: 'Structural collapse, aftershocks danger.', icon: 'image-broken-variant', priority: 'CRITICAL' },
  ],
};

const NatureScreen = ({ navigation, route }) => {
  const { service } = route.params || {};
  const { colors, fonts, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [selectedNature, setSelectedNature] = useState(null);

  useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      navigation.getParent()?.setOptions({ tabBarStyle: undefined });
    };
  }, [navigation]);

  const options = NATURES[service?.id] || NATURES['police'];

  const handleContinue = () => {
    if (selectedNature) {
      navigation.navigate('Severity', { service, nature: selectedNature });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, marginLeft: -8 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.primary, fontSize: fonts.md, fontWeight: fonts.bold, letterSpacing: 1 }}>
          SAHULAT 911
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('HomeMain')} style={{ padding: 8, marginRight: -8 }}>
          <MaterialCommunityIcons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
        <Text style={{ color: colors.textMuted, fontSize: fonts.sm, fontWeight: fonts.bold, alignSelf: 'flex-end', marginBottom: spacing.md }}>
          Category
        </Text>
        <Text style={{ color: colors.text, fontSize: 36, fontWeight: fonts.extrabold, marginBottom: spacing.sm, lineHeight: 40, letterSpacing: -1 }}>
          What is the specific nature of the incident?
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: fonts.md, lineHeight: 22 }}>
          You previously selected <Text style={{ color: colors.text, fontWeight: 'bold' }}>{service?.label}</Text>. Please choose the most accurate category to ensure the right units are dispatched.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.card,
              {
                backgroundColor: selectedNature?.id === option.id ? 'rgba(255, 59, 48, 0.1)' : colors.surface,
                borderColor: selectedNature?.id === option.id ? '#FF3B30' : 'rgba(255,255,255,0.05)',
                borderWidth: 1,
                borderRadius: radius.lg,
                marginBottom: spacing.md,
              }
            ]}
            onPress={() => setSelectedNature(option)}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
              <View style={[styles.iconBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                <MaterialCommunityIcons name={option.icon} size={24} color={colors.text} />
              </View>
            </View>
            
            <Text style={{ color: colors.text, fontSize: fonts.lg, fontWeight: fonts.bold, marginBottom: 8 }}>
              {option.label}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: fonts.sm, lineHeight: 20, marginBottom: spacing.lg }}>
              {option.desc}
            </Text>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#FF9F0A', fontSize: 10, fontWeight: fonts.bold, letterSpacing: 1 }}>
                {option.priority}
              </Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color={colors.text} />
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
          style={[styles.continueBtn, { backgroundColor: selectedNature ? '#FF2D20' : colors.surface, opacity: selectedNature ? 1 : 0.5 }]}
          onPress={handleContinue}
          disabled={!selectedNature}
        >
          <Text style={{ color: selectedNature ? '#FFF' : colors.textMuted, fontSize: fonts.md, fontWeight: fonts.bold, marginRight: 8 }}>Continue</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color={selectedNature ? '#FFF' : colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { padding: 20 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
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

export default NatureScreen;
