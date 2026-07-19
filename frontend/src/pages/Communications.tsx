
import React, { useState, useEffect, useRef } from 'react';
import { Truck, Shield, Flame, MapPin, Send, Phone, Radio, Activity } from 'lucide-react';
import { api } from '../services/api.service.ts';
import { Message, EmergencyUnit } from '../types.ts';
import { useAuth } from '../services/authContext.tsx';
import { io } from 'socket.io-client';

export const Communications: React.FC = () => {
  const { user } = useAuth();
  const [activeUnitId, setActiveUnitId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [units, setUnits] = useState<EmergencyUnit[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadUnits = async () => {
      try {
        const data = await api.units.getAll();
        setUnits(data);
        if (data.length > 0 && !activeUnitId) {
          setActiveUnitId(data[0].id);
        }
      } catch (e) { console.error(e); }
    };
    loadUnits();
  }, []);

  useEffect(() => {
    if (!activeUnitId) return;
    const loadHistory = async () => {
      try {
        const data = await api.comms.getHistory(activeUnitId);
        setMessages(data);
      } catch (e) { console.error(e); }
    };
    loadHistory();
  }, [activeUnitId]);

  useEffect(() => {
    const socket = io('http://192.168.18.17:5000');
    socket.on('message', (msg: Message) => {
      // Only add message if it belongs to the current active unit
      setMessages(prev => {
        if (msg.unitId === activeUnitId && !prev.find(m => m.id === msg.id)) {
          return [...prev, msg];
        }
        return prev;
      });
    });
    return () => {
      socket.disconnect();
    };
  }, [activeUnitId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const text = customText || inputText;
    if (!text.trim() || !activeUnitId) return;

    try {
      const dispatchMsg = await api.comms.sendMessage({
        unitId: activeUnitId,
        sender: 'DISPATCH',
        text: text,
        timestamp: new Date().toISOString(),
        type: 'TEXT'
      });

      // Wait for the socket to echo it back, or update immediately.
      // The backend `sendMessage` API responds with the saved message.
      setMessages(prev => {
        if (!prev.find(m => m.id === dispatchMsg.id)) {
          return [...prev, dispatchMsg];
        }
        return prev;
      });

      if (!customText) setInputText('');
    } catch (error) {
      console.error("Comms Error:", error);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] flex flex-col lg:flex-row gap-6 animate-in fade-in duration-700 text-[#e2e8f0]">
      {/* Sidebar / Top Strip on Mobile */}
      <div className="w-full lg:w-[320px] flex flex-col gap-4 shrink-0 lg:h-full">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tighter uppercase">Tactical Comms</h2>
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-2 h-2 bg-[#10b981] rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-[#10b981] uppercase">Live</span>
          </div>
        </div>

        {/* Unit List Container - Horizontal Scroll on Mobile, Vertical on Desktop */}
        <div className="flex-1 overflow-x-auto lg:overflow-y-auto lg:overflow-x-hidden no-scrollbar flex lg:flex-col gap-3 pb-2 lg:pb-4 min-h-[100px] lg:min-h-0">
          {units.map((unit) => (
            <button
              key={unit.id}
              onClick={() => setActiveUnitId(unit.id)}
              className={`p-4 md:p-5 rounded-[24px] border flex flex-col lg:flex-row items-center gap-3 lg:gap-4 transition-all relative shadow-lg min-w-[140px] lg:min-w-0 ${activeUnitId === unit.id ? 'bg-[#10b981]/10 border-[#10b981]' : 'bg-[#0b1411] border-white/5 hover:border-white/10'
                }`}
            >
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-[#06100c] border border-white/5 flex items-center justify-center text-[#10b981] shrink-0">
                {unit.id.startsWith('AMB') ? <Truck size={18} /> : <Shield size={18} />}
              </div>
              <div className="text-center lg:text-left min-w-0 w-full">
                <span className="text-xs md:text-sm font-black text-white uppercase block truncate">{unit.id}</span>
                <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase block truncate">{unit.status}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Status Footer - Hidden on mobile to save space */}
        <div className="hidden lg:flex p-6 bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] items-center gap-4">
          <Radio size={20} className="text-[#10b981] animate-pulse" />
          <div>
            <p className="text-xs font-black text-white uppercase">Encrypted Uplink</p>
            <p className="text-[9px] text-[#10b981] font-bold uppercase">Signal Active</p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] md:rounded-[40px] flex flex-col overflow-hidden shadow-2xl h-full">
        <div className="px-6 md:px-8 py-4 md:py-6 border-b border-white/5 flex justify-between items-center bg-[#06100c]/40 backdrop-blur-xl shrink-0">
          <h3 className="text-lg md:text-2xl font-black text-white uppercase tracking-tight">{activeUnitId || 'SELECT UNIT'} Terminal</h3>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-8 space-y-6 md:space-y-8 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === 'DISPATCH' ? 'items-end' : 'items-start'} gap-1.5 animate-in slide-in-from-bottom-2`}>
              <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase px-2">{msg.sender === 'DISPATCH' ? 'COMMAND' : activeUnitId}</span>
              <div className={`max-w-[85%] md:max-w-[80%] p-4 md:p-5 rounded-[20px] md:rounded-[24px] shadow-xl text-xs md:text-sm ${msg.sender === 'DISPATCH' ? 'bg-[#10b981] text-[#06100c] font-bold rounded-tr-none' : 'bg-[#06100c] border border-white/10 text-slate-200 font-medium rounded-tl-none'}`}>
                {msg.text}
              </div>
              <span className="text-[8px] text-slate-600 px-2 font-mono">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 md:p-8 bg-[#06100c]/60 border-t border-white/5 shrink-0">
          <form onSubmit={handleSendMessage} className="flex gap-2 md:gap-4">
            <input
              type="text"
              placeholder="Type operational message..."
              className="flex-1 bg-[#06100c] border border-[#10b981]/20 rounded-[20px] md:rounded-[24px] py-3 md:py-4 px-4 md:px-6 text-sm text-white focus:outline-none focus:border-[#10b981]/50 placeholder-slate-600 shadow-inner"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={!activeUnitId}
            />
            <button type="submit" disabled={!activeUnitId} className="w-12 h-12 md:w-14 md:h-14 bg-[#10b981] text-[#06100c] rounded-[18px] md:rounded-[20px] flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all disabled:opacity-50"><Send size={20} strokeWidth={3} /></button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Communications;
