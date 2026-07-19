import React from 'react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Navigation, 
  AlertCircle, 
  Users, 
  Truck, 
  Activity, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Clock,
  ShieldCheck
} from 'lucide-react';
import { UserRole } from './types.ts';

export const COLORS = {
  primary: '#10b981',
  background: '#06100c',
  card: '#0d1f17',
  border: 'rgba(16, 185, 129, 0.1)',
  text: '#e2e8f0',
  textMuted: '#94a3b8',
  danger: '#ef4444',
  warning: '#f59e0b'
};

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  isAdminOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'DASHBOARD', icon: <LayoutDashboard size={22} />, path: '/dashboard' },
  { id: 'live', label: 'LIVE', icon: <MapIcon size={22} />, path: '/map' },
  { id: 'dispatch', label: 'DISPATCH', icon: <Navigation size={22} />, path: '/incidents' },
  { id: 'approvals', label: 'ACCESS', icon: <ShieldCheck size={22} />, path: '/approvals', isAdminOnly: true },
  { id: 'safe', label: 'SAFE', icon: <ShieldCheck size={22} />, path: '/journeys' },
  { id: 'personnel', label: 'PERSONNEL', icon: <Users size={22} />, path: '/personnel' },
  { id: 'unit', label: 'UNIT', icon: <Truck size={22} />, path: '/units' },
  { id: 'disaster', label: 'DISASTER', icon: <Activity size={22} />, path: '/disaster' },
  { id: 'comm', label: 'COMM', icon: <MessageSquare size={22} />, path: '/comm' },
  { id: 'report', label: 'REPORT', icon: <BarChart3 size={22} />, path: '/reports' },
  { id: 'system', label: 'SYSTEM', icon: <Settings size={22} />, path: '/logs' },
  { id: 'shift', label: 'SHIFT', icon: <Clock size={22} />, path: '/shift' }
];