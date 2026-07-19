import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.service';
import { ShieldCheck, MapPin, Clock, AlertTriangle } from 'lucide-react';

import { io } from 'socket.io-client';

import { MiniMap } from '../components/MiniMap.tsx';

interface SafeJourney {
  _id: string;
  userName: string;
  userPhone: string;
  destination: string;
  startTime: string;
  expectedEndTime: string;
  status: string;
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  userDetails?: {
    cnic: string;
    address: string;
    emergencyContacts: Array<{ name: string; relation: string; phoneNumber: string }>;
  };
  incidentId?: string;
  incidentStatus?: string;
  incidentDetails?: {
    id: string;
    status: string;
    assignedUnit?: string;
    updatedAt?: string;
  };
}

const SafeJourneys: React.FC = () => {
  const [journeys, setJourneys] = useState<SafeJourney[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMapId, setExpandedMapId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchJourneys = useCallback(async () => {
    try {
      const data = await api.journeys.getActive();
      const journeyList = Array.isArray(data) ? data : [];
      setJourneys(journeyList);
    } catch (err) {
      console.error("Failed to fetch safe journeys:", err);
      setJourneys([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Dispatch: creates an incident and links it to the journey
  const handleDispatch = async (journeyId: string) => {
    if (actionLoading) return; // Prevent double-click
    setActionLoading(journeyId + '-dispatch');
    try {
      await api.journeys.dispatch(journeyId);
      await fetchJourneys();
    } catch (err) {
      console.error("Failed to dispatch unit for safe journey:", err);
      alert("Failed to dispatch unit. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  // Resolve: marks journey as completed and resolves associated incident
  const handleResolve = async (journeyId: string) => {
    if (actionLoading) return; // Prevent double-click
    setActionLoading(journeyId + '-resolve');
    try {
      await api.journeys.resolve(journeyId);
      await fetchJourneys();
    } catch (err) {
      console.error("Failed to resolve journey:", err);
      alert("Failed to resolve. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  const getProgressStep = (status?: string) => {
    switch (status) {
      case 'REQUEST_SUBMITTED':
        return 1;
      case 'UNIT_ASSIGNED':
      case 'UNIT_DISPATCHED':
      case 'UNIT_EN_ROUTE':
        return 2;
      case 'UNIT_ARRIVED':
      case 'ASSISTANCE_IN_PROGRESS':
        return 3;
      case 'REQUEST_COMPLETED':
      case 'REQUEST_CLOSED':
        return 4;
      default:
        return 1;
    }
  };

  useEffect(() => {
    fetchJourneys();
    const interval = setInterval(fetchJourneys, 8000);

    // Real-time socket updates
    const socket = io('http://192.168.18.17:5000');
    socket.on('incidentUpdated', () => fetchJourneys());
    socket.on('incidentStatusChanged', () => fetchJourneys());
    socket.on('incidentCreated', () => fetchJourneys());
    socket.on('unitAssigned', () => fetchJourneys());
    socket.on('safeJourneySOS', () => fetchJourneys());
    socket.on('safeJourneyCompleted', () => fetchJourneys());
    socket.on('safeJourneyStarted', () => fetchJourneys());

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [fetchJourneys]);

  return (
    <div className="p-8 space-y-8 animate-in fade-in zoom-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 text-white">
            <ShieldCheck className="w-10 h-10 text-emerald-400" />
            Active Safe Journeys
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Live monitoring of citizen guardian sessions.</p>
        </div>
      </header>

      {loading ? (
        <div className="text-gray-400">Loading active journeys...</div>
      ) : !journeys || journeys.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 border border-white/10 bg-white/5 rounded-2xl">
          <ShieldCheck className="w-16 h-16 text-emerald-500/50 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Active Journeys</h3>
          <p className="text-gray-400">There are currently no active Safe Journey Guardian sessions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {journeys.map((j) => {
            const isDelayed = j.expectedEndTime ? new Date() > new Date(j.expectedEndTime) : false;
            const isSOS = j.status === 'SOS_TRIGGERED';
            const hasIncident = !!j.incidentId;
            const cardBg = isSOS ? 'bg-[#18181b] border-white/10' : isDelayed ? 'bg-red-950/40 border-red-500/30' : 'bg-[#18181b] border-white/10';
            
            const progressStep = getProgressStep(j.incidentStatus || undefined);
            
            // Show dispatch button when: delayed OR SOS triggered, AND no incident created yet
            const showDispatch = (isDelayed || isSOS) && !hasIncident;
            // Show resolve button always when delayed or SOS (can resolve at any time)
            const showResolve = isDelayed || isSOS;
            
            return (
              <div key={j._id} className={`p-6 rounded-2xl border transition-all ${cardBg}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className={`text-lg font-bold ${isSOS ? 'text-red-400' : 'text-white'}`}>{j.userName || 'Unknown'}</h3>
                    <p className="text-sm text-gray-400">{j.userPhone || 'N/A'}</p>
                  </div>
                  {isSOS ? (
                    <span className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 text-blue-400 text-xs font-bold rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> {j.incidentStatus ? j.incidentStatus.replace(/_/g, ' ') : 'SOS TRIGGERED'}
                    </span>
                  ) : isDelayed ? (
                    <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold rounded-full flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> DELAYED
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-full">
                      ACTIVE
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-gray-300">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    <span className="text-sm">Heading to: <strong className="text-white">{j.destination || 'Unknown'}</strong></span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-300">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span className="text-sm">Started: {j.startTime ? new Date(j.startTime).toLocaleTimeString() : 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-300">
                    <Clock className="w-4 h-4 text-orange-400" />
                    <span className="text-sm">Expected Arrival: {j.expectedEndTime ? new Date(j.expectedEndTime).toLocaleTimeString() : 'N/A'}</span>
                  </div>
                </div>

                {/* Progress bar - show when incident exists */}
                {hasIncident && (
                  <div className="mt-5 mb-2">
                    <div className="flex justify-between text-xs text-gray-400 mb-2 px-1">
                      <span className={progressStep >= 1 ? 'text-blue-400 font-bold' : ''}>Submitted</span>
                      <span className={progressStep >= 2 ? 'text-blue-400 font-bold' : ''}>On the Way</span>
                      <span className={progressStep >= 3 ? 'text-emerald-400 font-bold' : ''}>Arrived</span>
                      <span className={progressStep >= 4 ? 'text-emerald-400 font-bold' : ''}>Resolved</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                      <div className={`h-full bg-blue-500 transition-all duration-500`} style={{ width: `${(progressStep / 4) * 100}%` }}></div>
                    </div>
                  </div>
                )}

                {/* Dispatch details - show when incident linked */}
                {hasIncident && j.incidentDetails && (
                  <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
                    <h4 className="text-white font-bold text-sm mb-2 uppercase tracking-wider">Dispatch Details</h4>
                    <p className="text-sm text-gray-300 mb-1"><strong>Report ID:</strong> {j.incidentDetails.id}</p>
                    <p className="text-sm text-gray-300 mb-1"><strong>Assigned Team:</strong> {j.incidentDetails.assignedUnit || 'Pending Assignment'}</p>
                    <p className="text-sm text-gray-300"><strong>Last Update:</strong> {j.incidentDetails.updatedAt ? new Date(j.incidentDetails.updatedAt).toLocaleTimeString() : 'N/A'}</p>
                  </div>
                )}

                {/* User details - show when SOS or has incident */}
                {(isSOS || hasIncident) && j.userDetails && (
                  <div className="mt-4 p-4 bg-black/40 rounded-xl border border-red-500/20">
                    <h4 className="text-red-400 font-bold text-sm mb-2 uppercase tracking-wider">User Details</h4>
                    <p className="text-sm text-gray-300"><strong>CNIC:</strong> {j.userDetails.cnic || 'N/A'}</p>
                    <p className="text-sm text-gray-300"><strong>Address:</strong> {j.userDetails.address || 'N/A'}</p>
                    
                    {j.userDetails.emergencyContacts && j.userDetails.emergencyContacts.length > 0 && (
                      <div className="mt-3">
                        <h4 className="text-red-400 font-bold text-sm mb-1 uppercase tracking-wider">Emergency Contacts</h4>
                        <ul className="space-y-1">
                          {j.userDetails.emergencyContacts.map((c, i) => (
                            <li key={i} className="text-sm text-gray-300">
                              • {c.name} ({c.relation}) - <span className="text-blue-400">{c.phoneNumber}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Action buttons */}
                <div className="mt-6 pt-4 border-t border-white/5 flex gap-2">
                   <button 
                     onClick={() => setExpandedMapId(expandedMapId === j._id ? null : j._id)}
                     className="flex-1 bg-white/5 hover:bg-white/10 text-white font-medium py-2 rounded-lg transition-colors text-sm border border-white/5"
                   >
                     {expandedMapId === j._id ? 'Hide Map' : 'View on Map'}
                   </button>
                   {showDispatch && (
                     <button 
                       onClick={() => handleDispatch(j._id)}
                       disabled={actionLoading === j._id + '-dispatch'}
                       className="flex-1 font-medium py-2 rounded-lg transition-colors text-sm border bg-red-600/20 border-red-500/50 hover:bg-red-600/30 text-red-400 disabled:opacity-50"
                     >
                       {actionLoading === j._id + '-dispatch' ? 'Dispatching...' : 'Dispatch Unit'}
                     </button>
                   )}
                   {showResolve && (
                     <button 
                       onClick={() => handleResolve(j._id)}
                       disabled={actionLoading === j._id + '-resolve'}
                       className="flex-1 font-medium py-2 rounded-lg transition-colors text-sm border bg-emerald-600/20 border-emerald-500/50 hover:bg-emerald-600/30 text-emerald-400 disabled:opacity-50"
                     >
                       {actionLoading === j._id + '-resolve' ? 'Resolving...' : 'Resolve'}
                     </button>
                   )}
                </div>

                {expandedMapId === j._id && j.currentLocation?.latitude && (
                  <div className="mt-4 rounded-xl overflow-hidden border border-white/10 h-48 relative">
                    <MiniMap
                      coordinates={[j.currentLocation.latitude, j.currentLocation.longitude]}
                      zoom={15}
                      markers={[
                        { pos: [j.currentLocation.latitude, j.currentLocation.longitude], type: 'USER', label: j.userName }
                      ]}
                      className="h-full w-full"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
};

export default SafeJourneys;
