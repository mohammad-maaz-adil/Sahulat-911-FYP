
import React, { useState, useEffect } from 'react';
import { api } from '../services/api.service.ts';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  MapPin, 
  MoreVertical, 
  Flame, 
  Truck, 
  Shield, 
  Activity, 
  Clock, 
  X, 
  Phone, 
  User, 
  Navigation, 
  Calendar,
  AlertCircle,
  ArrowUpRight,
  Loader2
} from 'lucide-react';
import { Incident, IncidentStatus, Department } from '../types.ts';
import { MiniMap } from '../components/MiniMap.tsx';

export const EmergencyRequests: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [viewMode, setViewMode] = useState<'LIST' | 'GRID'>('LIST');
  const [fullImage, setFullImage] = useState<string | null>(null);

  useEffect(() => {
    const loadIncidents = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.incidents.getAll();
        setIncidents(data);
      } catch (error: any) {
        console.error('Failed to load incidents:', error);
        setError(error.message || 'Failed to load incidents. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    loadIncidents();
  }, []);

  const getStatusColor = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.REQUESTED: return 'rose';
      case IncidentStatus.ON_THE_WAY: return 'blue';
      case IncidentStatus.ARRIVED: return 'emerald';
      case IncidentStatus.RESOLVED: return 'slate';
      default: return 'amber';
    }
  };

  const getTypeIcon = (type: Department) => {
    switch (type) {
      case Department.FIRE_DEPT: return <Flame className="text-rose-500" size={18} />;
      case Department.AMBULANCE: return <Truck className="text-blue-500" size={18} />;
      case Department.POLICE: return <Shield className="text-[#10b981]" size={18} />;
      default: return <AlertCircle className="text-slate-400" size={18} />;
    }
  };

  const filteredIncidents = incidents.filter(inc => 
    inc.id.toLowerCase().includes(search.toLowerCase()) ||
    inc.reporterName.toLowerCase().includes(search.toLowerCase()) ||
    inc.location.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center text-[#10b981]">
        <Loader2 className="animate-spin" size={48} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-rose-500 gap-4">
        <AlertCircle size={48} />
        <p className="text-sm font-bold">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs font-black uppercase hover:bg-rose-500/20 transition-all"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 text-[#e2e8f0]">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
         <div>
            <div className="flex items-center gap-3">
               <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Emergency Requests</h1>
               <div className="px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/20 rounded-md flex items-center gap-1.5 shadow-[0_0_10px_rgba(225,29,72,0.15)]">
                  <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></div>
                  <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Live Feed</span>
               </div>
            </div>
            <p className="text-slate-500 font-medium text-sm mt-1 uppercase tracking-widest">Real-time incoming dispatch queue</p>
         </div>
         <div className="flex gap-3 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-[#0b1411] border border-[#10b981]/20 rounded-xl text-slate-300 text-xs font-black tracking-widest hover:bg-[#10b981]/5 transition-all uppercase shadow-lg">
               <Download size={16} /> Export
            </button>
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-[#10b981] text-[#06100c] rounded-xl text-xs font-black tracking-widest hover:scale-105 transition-all glow-emerald uppercase shadow-lg">
               <Plus size={16} strokeWidth={3} /> Manual Entry
            </button>
         </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: 'Total Active', value: filteredIncidents.length.toString(), change: '+5.2%', color: 'emerald', icon: <Activity size={20}/> },
           { label: 'Pending Dispatch', value: filteredIncidents.filter(i => i.status === IncidentStatus.REQUESTED).length.toString(), sub: 'High Priority', color: 'rose', icon: <AlertCircle size={20}/> },
           { label: 'En Route', value: filteredIncidents.filter(i => i.status === IncidentStatus.ON_THE_WAY).length.toString(), sub: 'In Transit', color: 'blue', icon: <Truck size={20}/> },
           { label: 'Resolved Today', value: filteredIncidents.filter(i => i.status === IncidentStatus.RESOLVED).length.toString(), change: '↑ 12%', color: 'slate', icon: <Clock size={20}/> }
         ].map((card, i) => (
           <div key={i} className="bg-[#0b1411] border border-[#10b981]/10 rounded-[28px] p-6 shadow-xl relative overflow-hidden group hover:border-[#10b981]/30 transition-all">
              <div className={`absolute top-0 right-0 p-4 opacity-5 text-${card.color}-500 transform scale-150`}>{card.icon}</div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">{card.label}</span>
              <div className="flex items-end justify-between relative z-10">
                 <span className="text-4xl font-black text-white leading-none tracking-tight">{card.value}</span>
                 {card.change ? (
                    <span className={`text-[10px] font-black text-${card.color === 'slate' ? 'emerald' : card.color}-500 uppercase tracking-tighter bg-${card.color === 'slate' ? 'emerald' : card.color}-500/10 px-2 py-1 rounded`}>{card.change}</span>
                 ) : (
                    <span className={`text-[10px] font-black text-${card.color}-500 uppercase tracking-tighter flex items-center gap-1`}>{card.sub}</span>
                 )}
              </div>
           </div>
         ))}
      </div>

      {/* Main Content Block */}
      <div className="bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col min-h-[600px]">
         {/* Controls */}
         <div className="p-6 border-b border-[#10b981]/5 flex flex-wrap items-center justify-between gap-6 bg-[#06100c]/40 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex-1 min-w-[280px] relative group">
               <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981] transition-colors" size={18} />
               <input 
                 type="text" 
                 placeholder="Search by ID, Name, Location..."
                 className="w-full bg-[#06100c] border border-white/5 rounded-2xl py-3.5 pl-12 pr-6 text-xs md:text-sm text-slate-200 focus:outline-none focus:border-[#10b981]/40 transition-all placeholder-slate-700 shadow-inner font-bold"
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
               />
            </div>
            <div className="flex gap-3">
               <button className="px-5 py-3 bg-[#06100c] border border-white/5 rounded-xl text-[10px] font-black text-slate-400 flex items-center gap-2 transition-all hover:text-white hover:border-[#10b981]/30 uppercase tracking-widest"><Filter size={14}/> Filter</button>
            </div>
         </div>

         {/* List View */}
         <div className="flex-1 overflow-x-auto no-scrollbar bg-[#06100c]/20">
            <table className="w-full text-left min-w-[1000px] border-collapse">
               <thead>
                  <tr className="bg-[#06100c] text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] border-b border-[#10b981]/10 sticky top-0 z-10 shadow-lg">
                     <th className="px-8 py-5">Identifier</th>
                     <th className="px-8 py-5">Classification</th>
                     <th className="px-8 py-5">Location Vector</th>
                     <th className="px-8 py-5">Time Log</th>
                     <th className="px-8 py-5">Current Status</th>
                     <th className="px-8 py-5 text-right">Action</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/5">
                  {filteredIncidents.map((req) => (
                    <tr 
                      key={req.id} 
                      onClick={() => setSelectedIncident(req)}
                      className="hover:bg-[#10b981]/[0.02] transition-all group cursor-pointer"
                    >
                       <td className="px-8 py-6">
                          <div className="flex flex-col">
                             <span className="font-black text-sm text-slate-200 group-hover:text-[#10b981] transition-colors">{req.id}</span>
                             <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{req.reporterName}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-[#06100c] rounded-lg border border-white/5 flex items-center justify-center shadow-md">
                                {getTypeIcon(req.type)}
                             </div>
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{req.type}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 group-hover:text-slate-200 transition-colors">
                             <MapPin size={14} className="text-[#10b981]" /> <span className="truncate max-w-[180px] uppercase">{req.location}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6 text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
                          {new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </td>
                       <td className="px-8 py-6">
                          <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border flex w-fit items-center gap-2 ${
                             req.status === IncidentStatus.REQUESTED ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                             req.status === IncidentStatus.RESOLVED ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                             'bg-blue-500/10 text-blue-500 border-blue-500/20'
                          }`}>
                             <div className={`w-1.5 h-1.5 rounded-full ${req.status === IncidentStatus.REQUESTED ? 'bg-rose-500 animate-pulse' : 'bg-current'}`}></div>
                             {req.status}
                          </span>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <button className="p-2 bg-[#06100c] border border-white/10 rounded-lg text-slate-500 hover:text-white hover:border-[#10b981]/30 transition-all group-hover:shadow-lg">
                             <ArrowUpRight size={16}/>
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#000000]/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-[#0b1411] border border-[#10b981]/20 rounded-[40px] w-full max-w-5xl overflow-hidden shadow-3xl relative animate-in zoom-in-95 duration-500 flex flex-col md:flex-row h-[80vh] md:h-auto">
            
            {/* Left Panel: Info */}
            <div className="flex-1 p-8 md:p-10 space-y-8 overflow-y-auto no-scrollbar">
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                     <div className={`w-16 h-16 rounded-[24px] bg-${getStatusColor(selectedIncident.status)}-500/10 text-${getStatusColor(selectedIncident.status)}-500 border border-${getStatusColor(selectedIncident.status)}-500/20 flex items-center justify-center`}>
                        {getTypeIcon(selectedIncident.type)}
                     </div>
                     <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">{selectedIncident.id}</h2>
                        <div className="flex items-center gap-2 mt-2">
                           <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase bg-${getStatusColor(selectedIncident.status)}-500/10 text-${getStatusColor(selectedIncident.status)}-500 border border-${getStatusColor(selectedIncident.status)}-500/20`}>
                              {selectedIncident.status}
                           </div>
                           <div className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-800 text-slate-400 border border-slate-700">
                              {selectedIncident.severity} Severity
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <div className="bg-[#06100c] p-6 rounded-3xl border border-white/5 space-y-4">
                     <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Situation Report</p>
                     <p className="text-sm font-medium text-slate-300 leading-relaxed italic">"{selectedIncident.description}"</p>
                     {selectedIncident.mediaUri && (
                        <div className="mt-4">
                           <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">Incident Photo</p>
                           <img 
                              src={selectedIncident.mediaUri} 
                              alt="Incident" 
                              className="w-full h-auto rounded-xl max-h-48 object-cover cursor-pointer hover:opacity-80 transition-opacity" 
                              onClick={() => setFullImage(selectedIncident.mediaUri!)}
                           />
                        </div>
                     )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-[#06100c] p-5 rounded-2xl border border-white/5 space-y-1">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest"><User size={12}/> Reporter</div>
                        <p className="text-sm font-black text-white">{selectedIncident.reporterName}</p>
                        <p className="text-xs font-mono text-emerald-500">{selectedIncident.reporterPhone}</p>
                     </div>
                     <div className="bg-[#06100c] p-5 rounded-2xl border border-white/5 space-y-1">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest"><Shield size={12}/> Unit</div>
                        <p className="text-sm font-black text-white">{selectedIncident.assignedUnit || 'PENDING'}</p>
                        <p className="text-xs font-mono text-slate-500">ETA: {selectedIncident.responseTime || '--'}</p>
                     </div>
                  </div>
               </div>

               <div className="pt-4 flex gap-4">
                  <button className="flex-1 bg-[#10b981] text-[#06100c] py-4 rounded-xl font-black text-xs tracking-[0.2em] shadow-xl uppercase hover:scale-[1.02] transition-all">Authorize Response</button>
                  <button onClick={() => setSelectedIncident(null)} className="px-8 py-4 bg-[#06100c] border border-white/10 text-slate-500 rounded-xl font-black text-xs tracking-[0.2em] uppercase hover:text-white transition-all">Close</button>
               </div>
            </div>

            {/* Right Panel: Map */}
            <div className="w-full md:w-[400px] bg-[#06100c] relative border-l border-white/5">
               <div className="absolute top-6 left-6 z-10 bg-[#0b1411]/90 backdrop-blur px-4 py-2 rounded-xl border border-emerald-500/20 shadow-xl">
                  <div className="flex items-center gap-2">
                     <MapPin size={14} className="text-[#10b981]" />
                     <span className="text-[10px] font-black text-white uppercase tracking-widest">{selectedIncident.location}</span>
                  </div>
               </div>
               <MiniMap coordinates={selectedIncident.coordinates} className="w-full h-full opacity-80" zoom={15} 
                  markers={[{ pos: selectedIncident.coordinates, type: 'INCIDENT', label: 'TARGET' }]}
               />
            </div>

          </div>
        </div>
      )}

      {/* Full Screen Image Modal */}
      {fullImage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black p-4 animate-in fade-in duration-300" onClick={() => setFullImage(null)}>
           <button className="absolute top-6 right-6 text-white bg-white/10 hover:bg-rose-500 p-3 rounded-full transition-all">
              <X size={24} />
           </button>
           <img src={fullImage} alt="Full Screen Incident" className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};
