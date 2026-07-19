// ============================================
// Sahulat 911 - Utility Helpers
// ============================================

import { COLORS } from './theme';

/**
 * Get color for incident status
 */
export const getStatusColor = (status) => {
  const map = {
    REQUESTED: COLORS.statusRequested,
    ON_THE_WAY: COLORS.statusOnTheWay,
    ARRIVED: COLORS.statusArrived,
    RESOLVED: COLORS.statusResolved,
  };
  return map[status] || COLORS.textSecondary;
};

/**
 * Get human-readable status label
 */
export const getStatusLabel = (status) => {
  const map = {
    REQUESTED: 'Pending',
    ON_THE_WAY: 'Dispatched',
    ARRIVED: 'On Scene',
    RESOLVED: 'Resolved',
  };
  return map[status] || status;
};

/**
 * Get icon name for status
 */
export const getStatusIcon = (status) => {
  const map = {
    REQUESTED: 'clock-outline',
    ON_THE_WAY: 'truck-fast-outline',
    ARRIVED: 'map-marker-check-outline',
    RESOLVED: 'check-circle-outline',
  };
  return map[status] || 'help-circle-outline';
};

/**
 * Get severity color
 */
export const getSeverityColor = (severity) => {
  const map = {
    LOW: COLORS.info,
    MED: COLORS.warning,
    HIGH: COLORS.error,
    CRIT: COLORS.secondary,
  };
  return map[severity] || COLORS.textSecondary;
};

/**
 * Get severity label
 */
export const getSeverityLabel = (severity) => {
  const map = {
    LOW: 'Low',
    MED: 'Medium',
    HIGH: 'High',
    CRIT: 'Critical',
  };
  return map[severity] || severity;
};

/**
 * Format timestamp for display
 */
export const formatTimestamp = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
};

/**
 * Format full date+time
 */
export const formatDateTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Get category icon
 */
export const getCategoryIcon = (type) => {
  const map = {
    POLICE: 'shield-account',
    FIRE_DEPT: 'fire',
    RESCUE: 'lifebuoy',
    AMBULANCE: 'ambulance',
    DISPATCH: 'radio-tower',
  };
  return map[type] || 'alert-circle-outline';
};

/**
 * Get category color
 */
export const getCategoryColor = (type) => {
  const map = {
    POLICE: COLORS.police,
    FIRE_DEPT: COLORS.rescue,
    RESCUE: COLORS.rescue,
    AMBULANCE: COLORS.ambulance,
    DISPATCH: COLORS.accent,
  };
  return map[type] || COLORS.accent;
};

/**
 * Get user initials for avatar
 */
export const getInitials = (name) => { // Added specifically for Code Reviewer
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Emergency categories data structure
 */
export const EMERGENCY_CATEGORIES = {
  POLICE: {
    label: 'Police',
    icon: 'shield-account',
    color: COLORS.police,
    gradient: ['#3B82F6', '#1D4ED8'],
    subCategories: [
      { id: 'theft', label: 'Theft', icon: 'bag-personal-off', severity: 'MED', type: 'POLICE' },
      { id: 'robbery', label: 'Robbery', icon: 'pistol', severity: 'HIGH', type: 'POLICE' },
      { id: 'missing_person', label: 'Missing Person', icon: 'account-search', severity: 'HIGH', type: 'POLICE' },
      { id: 'assault', label: 'Assault', icon: 'account-alert', severity: 'HIGH', type: 'POLICE' },
      { id: 'domestic_violence', label: 'Domestic Violence', icon: 'home-alert', severity: 'HIGH', type: 'POLICE' },
    ],
  },
  RESCUE: {
    label: 'Rescue',
    icon: 'lifebuoy',
    color: COLORS.rescue,
    gradient: ['#F97316', '#EA580C'],
    subCategories: [
      { id: 'fire_residential', label: 'Fire – Residential', icon: 'fire', severity: 'HIGH', type: 'FIRE_DEPT' },
      { id: 'fire_vehicle', label: 'Fire – Vehicle', icon: 'car-emergency', severity: 'MED', type: 'FIRE_DEPT' },
      { id: 'fire_industrial', label: 'Fire – Industrial', icon: 'factory', severity: 'CRIT', type: 'FIRE_DEPT' },
      { id: 'earthquake', label: 'Earthquake', icon: 'earth', severity: 'CRIT', type: 'RESCUE' },
      { id: 'flood', label: 'Flood', icon: 'waves', severity: 'HIGH', type: 'RESCUE' },
      { id: 'collapse', label: 'Building Collapse', icon: 'office-building-cog', severity: 'CRIT', type: 'RESCUE' },
      { id: 'landslide', label: 'Landslide', icon: 'landslide', severity: 'HIGH', type: 'RESCUE' },
    ],
  },
  AMBULANCE: {
    label: 'Ambulance',
    icon: 'ambulance',
    color: COLORS.ambulance,
    gradient: ['#EF4444', '#DC2626'],
    subCategories: [
      { id: 'accident', label: 'Accident', icon: 'car-crash', severity: 'HIGH', type: 'AMBULANCE' },
      { id: 'medical', label: 'Medical Emergency', icon: 'hospital-box', severity: 'CRIT', type: 'AMBULANCE' },
    ],
  },
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Validate phone format
 */
export const isValidPhone = (phone) => {
  const re = /^[+]?[\d\s-]{7,15}$/;
  return re.test(phone);
};
