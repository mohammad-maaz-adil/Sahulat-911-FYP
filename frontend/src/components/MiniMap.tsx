import React, { useEffect, useRef } from 'react';

interface MiniMapProps {
  coordinates: [number, number];
  className?: string;
  zoom?: number;
  markers?: Array<{ pos: [number, number]; type: string; label?: string }>;
  path?: Array<[number, number]>;
  mapStyle?: string;
  onMapClick?: (lat: number, lng: number) => void;
}

const MiniMapComponent: React.FC<MiniMapProps> = ({ 
  coordinates, 
  className = "", 
  zoom = 14, 
  markers = [], 
  path = [],
  onMapClick 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);

  useEffect(() => {
    const loadLeaflet = async () => {
      if ((window as any).L) return;
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }
      if (!document.getElementById('leaflet-js')) {
        await new Promise((resolve) => {
          const script = document.createElement('script');
          script.id = 'leaflet-js';
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.onload = resolve;
          document.head.appendChild(script);
        });
      }
    };
    loadLeaflet();
  }, []);

  useEffect(() => {
    if (!coordinates || coordinates.length < 2) return;
    const L = (window as any).L;
    if (!mapRef.current || !L) return;

    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView(coordinates, zoom);

      leafletMap.current.on('click', (e: any) => {
        if (onMapClick) onMapClick(e.latlng.lat, e.latlng.lng);
      });
    } else {
      leafletMap.current.flyTo(coordinates, zoom, { animate: true, duration: 1 });
    }

    if (tileLayerRef.current) tileLayerRef.current.remove();
    // Default Dark Mode
    tileLayerRef.current = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(leafletMap.current);

    leafletMap.current.eachLayer((layer: any) => {
        if (layer instanceof L.Marker || layer instanceof L.Polyline || layer.options?.className === 'custom-div-icon') {
            leafletMap.current.removeLayer(layer);
        }
    });

    markers.forEach(m => {
      let color = '#3b82f6';
      if (m.type === 'INCIDENT') color = '#ef4444';
      if (m.type === 'UNIT') color = '#10b981';
      if (m.type === 'HOSPITAL') color = '#f59e0b';

      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="relative w-10 h-10 flex items-center justify-center">
                <div class="absolute inset-0 rounded-full animate-pulse opacity-20" style="background-color: ${color}"></div>
                <div class="w-3.5 h-3.5 rounded-full border-2 border-white shadow-2xl" style="background-color: ${color}; filter: drop-shadow(0 0 4px ${color})"></div>
                ${m.label ? `<div class="absolute -top-6 whitespace-nowrap bg-[#0b1411] text-[9px] font-black px-2 py-0.5 rounded text-white border border-[#10b981]/20 shadow-xl uppercase tracking-widest z-50">${m.label}</div>` : ''}
              </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      L.marker(m.pos, { icon }).addTo(leafletMap.current);
    });

    if (path.length > 1) {
      L.polyline(path, { color: '#10b981', weight: 4, dashArray: '8, 12' }).addTo(leafletMap.current);
    } else {
       const color = '#ef4444';
       const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="relative w-10 h-10 flex items-center justify-center"><div class="absolute inset-0 rounded-full animate-pulse opacity-20" style="background-color: ${color}"></div><div class="w-3.5 h-3.5 rounded-full border-2 border-white shadow-2xl" style="background-color: ${color}; filter: drop-shadow(0 0 4px ${color})"></div></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      L.marker(coordinates, { icon }).addTo(leafletMap.current);
    }

    setTimeout(() => { if (leafletMap.current) leafletMap.current.invalidateSize(); }, 200);

  }, [coordinates, zoom, markers, path]);

  return <div ref={mapRef} className={`w-full bg-[#06100c] rounded-3xl relative overflow-hidden border border-[#10b981]/20 ${className} shadow-2xl`} style={{ minHeight: '100%' }} />;
};

// Memoize the component to prevent unnecessary re-renders
export const MiniMap = React.memo(MiniMapComponent);