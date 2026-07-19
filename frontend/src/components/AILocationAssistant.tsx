import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Search, Loader2, MapPin, Navigation, ExternalLink, ShieldAlert, Activity } from 'lucide-react';

interface GroundingChunk {
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: string[];
    };
  };
}

interface AILocationAssistantProps {
  location: string;
  coordinates: [number, number];
  onEstimateUpdate?: (eta: string) => void;
}

export const AILocationAssistant: React.FC<AILocationAssistantProps> = ({ location, coordinates, onEstimateUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [groundingLinks, setGroundingLinks] = useState<GroundingChunk[]>([]);
  const [queryType, setQueryType] = useState<'hospitals' | 'fire' | 'police' | 'eta'>('hospitals');

  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || "" });

  const runLocationIntelligence = async () => {
    setLoading(true);
    setResult(null);
    setGroundingLinks([]);

    try {
      let prompt = "";
      if (queryType === 'hospitals') {
        prompt = `Find the 3 nearest government and private hospitals near ${location} (Coordinates: ${coordinates[0]}, ${coordinates[1]}). Provide their names and approximate distance.`;
      } else if (queryType === 'fire') {
        prompt = `Locate the nearest fire stations or emergency response hubs near ${location} (Coordinates: ${coordinates[0]}, ${coordinates[1]}).`;
      } else if (queryType === 'eta') {
        prompt = `Based on current traffic conditions near ${location} (${coordinates[0]}, ${coordinates[1]}), estimate the arrival time for an emergency vehicle traveling from a 5km radius. Provide a realistic tactical window (e.g., 4-7 minutes).`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: coordinates[0],
                longitude: coordinates[1]
              }
            }
          }
        },
      });

      setResult(response.text || "No specific data returned.");
      
      // Extract grounding links as per mandatory requirement
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setGroundingLinks(chunks as GroundingChunk[]);

      // If it's an ETA query, try to extract a simple string for the parent
      if (queryType === 'eta' && onEstimateUpdate && response.text) {
        const etaMatch = response.text.match(/\d+-\d+\s+minutes|\d+\s+minutes/i);
        if (etaMatch) onEstimateUpdate(etaMatch[0]);
      }

    } catch (error) {
      console.error("Location Intelligence Error:", error);
      setResult("Strategic communication failure. Unable to reach Maps Grounding relay.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0b1411] border border-[#10b981]/20 rounded-3xl p-6 space-y-6 shadow-2xl overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Navigation size={80} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
            <Activity size={20} className={loading ? "animate-spin" : ""} />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest">Tactical Intelligence</h3>
            <p className="text-[9px] text-slate-500 font-bold uppercase">Google Maps Grounded Analysis</p>
          </div>
        </div>
        
        <div className="flex bg-[#06100c] p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => setQueryType('hospitals')}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${queryType === 'hospitals' ? 'bg-[#10b981] text-[#06100c]' : 'text-slate-500 hover:text-white'}`}
          >
            Hospitals
          </button>
          <button 
            onClick={() => setQueryType('eta')}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${queryType === 'eta' ? 'bg-[#10b981] text-[#06100c]' : 'text-slate-500 hover:text-white'}`}
          >
            ETA Calc
          </button>
        </div>
      </div>

      <button 
        onClick={runLocationIntelligence}
        disabled={loading}
        className="w-full bg-[#10b981] text-[#06100c] py-3 rounded-xl font-black text-[10px] tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-lg glow-emerald uppercase disabled:opacity-50"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
        {loading ? 'Initializing Grounding...' : 'Request Location Intel'}
      </button>

      {(result || loading) && (
        <div className="bg-[#06100c] border border-white/5 rounded-2xl p-4 space-y-4 animate-in fade-in duration-500">
          {loading ? (
            <div className="space-y-3">
              <div className="h-2 w-3/4 bg-[#10b981]/10 rounded animate-pulse"></div>
              <div className="h-2 w-1/2 bg-[#10b981]/10 rounded animate-pulse"></div>
              <div className="h-2 w-5/6 bg-[#10b981]/10 rounded animate-pulse"></div>
            </div>
          ) : (
            <>
              <div className="text-xs text-slate-300 leading-relaxed font-medium whitespace-pre-line">
                {result}
              </div>

              {groundingLinks.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-white/5">
                  <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Verified Map Sources:</p>
                  <div className="grid grid-cols-1 gap-2">
                    {groundingLinks.map((chunk, i) => chunk.maps && (
                      <a 
                        key={i} 
                        href={chunk.maps.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/10 rounded-xl transition-all group"
                      >
                        <span className="text-[10px] font-bold text-emerald-500 truncate pr-2">{chunk.maps.title}</span>
                        <ExternalLink size={12} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
