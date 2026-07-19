import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api.service.ts';
import { HeatMap } from '../components/HeatMap.tsx';
import { MapPin, Info, Layers, Activity, Navigation, Maximize2, Siren, ChevronRight, Shield, X } from 'lucide-react';
import { Incident, EmergencyUnit } from '../types.ts';
import { io } from 'socket.io-client';

export const LiveMap: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [units, setUnits] = useState<EmergencyUnit[]>([]);
  const [heatmapActive, setHeatmapActive] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [fullImage, setFullImage] = useState<string | null>(null);
  
  // Responsive Map Sizing Logic
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapDimensions, setMapDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const fetchData = async () => {
        try {
            const [incData, unitData] = await Promise.all([
                api.incidents.getAll(),
                api.units.getAll()
            ]);
            setIncidents(incData);
            setUnits(unitData);
        } catch (e) {
            console.error("Map Data Error", e);
        }
    };
    fetchData();

    // Auto-refresh map data every 10s
    const interval = setInterval(fetchData, 10000);

    const updateSize = () => {
      if (mapContainerRef.current) {
        setMapDimensions({
          width: mapContainerRef.current.offsetWidth,
          height: mapContainerRef.current.offsetHeight
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (mapContainerRef.current) observer.observe(mapContainerRef.current);

    // Socket Connection
    const socket = io('http://192.168.18.17:5000');
    socket.on('personnelLocationUpdated', (data: any) => {
        setUnits((prevUnits) => {
             const existingIdx = prevUnits.findIndex(u => u.id === data.userId || u.id === data.badgeId);
             if (existingIdx > -1) {
                  const newUnits = [...prevUnits];
                  newUnits[existingIdx] = {
                      ...newUnits[existingIdx],
                      coordinates: data.coordinates
                  };
                  return newUnits;
             } else {
                  // Wait, maybe we should add them as a unit
                  return [...prevUnits, {
                      id: data.userId,
                      type: data.department || 'Personnel',
                      status: 'Available', // Or get from data if possible
                      coordinates: data.coordinates
                  }];
             }
        });
    });

    return () => {
        observer.disconnect();
        clearInterval(interval);
        socket.disconnect();
    };
  }, []);

  // Sort incidents by severity (High/Critical first, then Mid, then Low)
  const sortedIncidents = [...incidents].sort((a, b) => {
    const severityOrder = { 'CRIT': 0, 'HIGH': 1, 'MED': 2, 'LOW': 3 };
    return (severityOrder[a.severity] || 99) - (severityOrder[b.severity] || 99);
  });

  const selectedInc = incidents.find(i => i.id === selected);

  return (
    <div className="min-h-screen pb-10 animate-in fade-in duration-500 flex flex-col">
      
      {/* --- HEADER --- */}
      <div className="max-w-[1920px] w-full mx-auto px-4 md:px-8 pt-4 mb-6">
        <div className="flex flex-col md:flex-row items-end gap-6 border-b border-[#10b981]/10 pb-6">
            <div className="space-y-2 shrink-0">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase whitespace-nowrap">
                        LIVE TACTICAL MAP
                    </h1>
                    <div className="relative mt-1">
                        <div className="w-4 h-4 bg-[#10b981] rounded-full animate-ping absolute inset-0 opacity-75"></div>
                        <div className="w-4 h-4 bg-[#10b981] rounded-full relative shadow-[0_0_15px_#10b981]"></div>
                    </div>
                </div>
                <p className="text-slate-400 text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                    Geospatial visualization of active threats and unit positions
                </p>
            </div>
        </div>
      </div>

      {/* --- MAIN CONTENT GRID --- */}
      <div className="flex-1 max-w-[1920px] w-full mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-[600px]">
        
        {/* --- LEFT: MAP CONTAINER (Takes 3 Cols) --- */}
        <div className="lg:col-span-3 relative h-[60vh] lg:h-auto min-h-[500px] rounded-[32px] overflow-hidden border border-[#10b981]/20 shadow-2xl bg-[#06100c] group z-0">
            
            {/* Map Canvas Wrapper */}
            <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-10">
                <HeatMap 
                    incidents={incidents} 
                    units={units}
                    width={mapDimensions.width} 
                    height={mapDimensions.height} 
                />
            </div>

            {/* Overlay: Tile Configuration / Legend (High Z-Index to prevent hiding) */}
            <div className="absolute top-6 left-6 z-[60] animate-in slide-in-from-left-4 duration-500 pointer-events-auto">
                <div className="bg-[#0b1411]/90 backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-xl max-w-[240px]">
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                        <Layers size={14} className="text-[#10b981]" />
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Tile Configuration</h4>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Critical</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] font-mono text-rose-500">High</span>
                                <div className="w-16 h-1.5 rounded-full bg-gradient-to-r from-transparent to-rose-500 opacity-80"></div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Unit Pos</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] font-mono text-blue-500">Live</span>
                                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overlay: Bottom Right Controls */}
            <div className="absolute bottom-6 right-6 z-[60] flex flex-col gap-3 pointer-events-auto">
                 <button className="w-12 h-12 bg-[#0b1411]/90 backdrop-blur border border-white/10 text-[#10b981] rounded-2xl flex items-center justify-center hover:bg-[#10b981] hover:text-[#06100c] hover:scale-110 transition-all shadow-lg">
                    <Navigation size={20} />
                 </button>
                 <button className="w-12 h-12 bg-[#10b981] text-[#06100c] rounded-2xl flex items-center justify-center hover:scale-110 transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                    <Maximize2 size={20} strokeWidth={3} />
                 </button>
            </div>

            {/* Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-[5] bg-[length:100%_2px,3px_100%] opacity-20"></div>
        </div>

        {/* --- RIGHT: SIDEBAR (Priority Intel) --- */}
        <div className="space-y-6 flex flex-col h-full overflow-hidden">
            
            {/* Priority Intel List */}
            <div className="bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] p-6 flex-1 flex flex-col min-h-0 shadow-xl overflow-hidden">
                <div className="flex items-center justify-between mb-6 shrink-0">
                    <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Shield className="text-[#10b981]" size={18} /> 
                        Priority Intel
                    </h3>
                    <span className="px-2 py-1 rounded bg-[#10b981]/10 text-[9px] font-black text-[#10b981] border border-[#10b981]/20 animate-pulse">
                        LIVE FEED
                    </span>
                </div>

                <div className="space-y-3 overflow-y-auto no-scrollbar pr-2 flex-1">
                    {sortedIncidents.length === 0 ? (
                        <div className="text-center py-10 text-slate-600 text-[10px] font-black uppercase">No Active Signals</div>
                    ) : (
                        sortedIncidents.map(inc => (
                        <button
                            key={inc.id}
                            onClick={() => setSelected(inc.id)}
                            className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 relative group ${
                            selected === inc.id 
                                ? 'bg-[#10b981]/10 border-[#10b981]/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                                : 'bg-[#06100c]/40 border-white/5 hover:border-[#10b981]/30 hover:bg-[#06100c]/80'
                            }`}
                        >
                            {/* Selection Indicator */}
                            {selected === inc.id && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#10b981] rounded-r-full shadow-[0_0_10px_#10b981]"></div>
                            )}

                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                                    inc.severity === 'CRIT' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 
                                    inc.severity === 'HIGH' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                    'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                }`}>
                                    {inc.type}
                                </span>
                                {inc.severity === 'CRIT' && (
                                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_#ef4444]"></div>
                                )}
                            </div>
                            
                            <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-[#10b981] transition-colors mb-1">
                                {inc.description}
                            </h4>
                            
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                                    <MapPin size={10} className="text-[#10b981]" /> 
                                    {inc.location.split(',')[0]}
                                </p>
                                <ChevronRight size={12} className={`text-slate-600 transition-transform ${selected === inc.id ? 'translate-x-1 text-[#10b981]' : ''}`} />
                            </div>
                        </button>
                        ))
                    )}
                </div>
            </div>

            {/* Selected Detail Card (Bottom Right) */}
            <div className={`transition-all duration-500 ease-out ${selectedInc ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4 grayscale'}`}>
                {selectedInc ? (
                    <div className="bg-[#0e1a16] border border-rose-500/20 rounded-[24px] p-6 shadow-2xl relative overflow-hidden group">
                        {/* Background Pulse */}
                        <div className="absolute -right-10 -top-10 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl group-hover:bg-rose-500/20 transition-all"></div>
                        
                        <h3 className="text-xs font-black text-rose-500 uppercase flex items-center gap-2 mb-4 relative z-10">
                            <Siren size={14} className="animate-pulse" /> 
                            Target Intelligence
                        </h3>
                        
                        <div className="space-y-4 relative z-10">
                            <p className="text-xs font-medium text-slate-300 leading-relaxed">
                                High-priority signal detected at <span className="text-white font-bold">{selectedInc.location}</span>. Immediate containment protocol advised.
                            </p>
                            
                            {selectedInc.mediaUri && (
                                <div className="mt-2 mb-2">
                                    <img 
                                      src={selectedInc.mediaUri} 
                                      alt="Incident" 
                                      className="w-full h-auto rounded-lg max-h-32 object-cover border border-white/10 cursor-pointer hover:opacity-80 transition-opacity" 
                                      onClick={() => setFullImage(selectedInc.mediaUri!)}
                                    />
                                </div>
                            )}
                            
                            <div className="bg-[#06100c] p-3 rounded-xl border border-white/5 grid grid-cols-2 gap-2">
                                <div>
                                    <span className="text-[8px] font-black text-slate-600 uppercase block">Lat</span>
                                    <span className="text-[10px] font-mono font-bold text-[#10b981]">{selectedInc.coordinates[0].toFixed(4)}</span>
                                </div>
                                <div>
                                    <span className="text-[8px] font-black text-slate-600 uppercase block">Lng</span>
                                    <span className="text-[10px] font-mono font-bold text-[#10b981]">{selectedInc.coordinates[1].toFixed(4)}</span>
                                </div>
                                <div className="col-span-2 pt-2 border-t border-white/5 mt-1">
                                    <span className="text-[8px] font-black text-slate-600 uppercase block">Status</span>
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded inline-block mt-1">
                                        {selectedInc.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-[#0b1411]/50 border border-white/5 rounded-[24px] p-6 flex flex-col items-center justify-center text-center h-[200px]">
                        <Info size={24} className="text-slate-600 mb-2 opacity-50" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select a signal for analysis</p>
                    </div>
                )}
            </div>

        </div>
      </div>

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