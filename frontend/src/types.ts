
export enum UserRole {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
  SUPERVISOR = 'SUPERVISOR',
  PENDING = 'PENDING',
  CITIZEN = 'CITIZEN'
}

export enum Department {
  AMBULANCE = 'AMBULANCE',
  FIRE_DEPT = 'FIRE_DEPT',
  POLICE = 'POLICE',
  DISPATCH = 'DISPATCH',
  RESCUE = 'RESCUE'
}

export enum IncidentStatus {
  REQUESTED = 'REQUEST_SUBMITTED',
  ON_THE_WAY = 'UNIT_EN_ROUTE',
  ARRIVED = 'UNIT_ARRIVED',
  RESOLVED = 'REQUEST_COMPLETED'
}

export enum IncidentSeverity {
  LOW = 'LOW',
  MED = 'MED',
  HIGH = 'HIGH',
  CRIT = 'CRIT'
}

export interface User {
  id: string;
  fullName: string;
  badgeId: string;
  email: string;
  role: UserRole;
  department: Department;
  twoFactorEnabled: boolean;
  avatar?: string;
  designation?: string;
  status?: 'On-Duty' | 'Busy' | 'On-Break' | 'Inactive' | 'Suspended';
  vehicle?: string;
  mustResetPassword?: boolean;
  phoneNumber?: string;
  shiftSchedule?: string;
  isOnline?: boolean;  // Real-time online status from session tracking
}

export interface AccessRequest {
  id: string;
  fullName: string;
  badgeId: string;
  email: string;
  department: Department;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  timestamp: string;
}

export interface Incident {
  id: string;
  type: Department;
  reporterName: string;
  reporterPhone: string;
  location: string;
  coordinates: [number, number];
  timestamp: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  description: string;
  mediaUri?: string;
  assignedUnit?: string;
  responseTime?: string;
  timeline?: { state: string; done: boolean; current: boolean; timestamp: string }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  ipAddress: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
  details: string;
  device?: string;
  browser?: string;
  locationContext?: string;
}

export interface Disaster {
  id: string;
  type: string;
  location: string;
  coordinates: [number, number]; // Added coordinates
  startTime: string;
  alertLevel: 'RED' | 'ORANGE' | 'YELLOW';
  impact: number;
  status: 'ACTIVE' | 'CONTAINED' | 'RESOLVED';
  radius?: number; // Added impact radius in km
  affectedPopulation?: number; // Added for stats
}

export interface Hazard {
  id: string;
  type: string;
  location: string;
  impactRadius: number;
  evacuationLevel: number;
}

export interface Message {
  id: string;
  unitId: string;
  sender: 'UNIT' | 'DISPATCH';
  text: string;
  timestamp: string;
  type: 'TEXT' | 'STATUS' | 'ALERT';
}

export interface EmergencyUnit {
  id: string;
  type: string;
  status: 'Available' | 'Busy (Active)' | 'Out of Service' | 'Maintenance';
  coverageArea: string;
  capability: string;
  capacity: number;
  eta?: string;
  coordinates?: [number, number];
  assignedDisasterId?: string;
}

export interface Shift {
  id: string;
  userId: string;
  userName: string;
  dept: Department;
  date: string;
  type: 'DS' | 'NS' | 'OC';
}
