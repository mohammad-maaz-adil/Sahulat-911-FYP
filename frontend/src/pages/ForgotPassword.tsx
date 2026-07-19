import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Send, BadgeCheck, Loader2, Radio, ExternalLink, Asterisk, Shield } from 'lucide-react';
import { api } from '../services/api.service.ts';

export const ForgotPassword: React.FC = () => {
  const navigate = (ReactRouterDOM as any).useNavigate();
  const [adminId, setAdminId] = useState('');
  const [step, setStep] = useState<'ID' | 'SENT'>('ID');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
       // Use real API instead of mockDb
      const response = await api.auth.initiateReset(adminId);
       if (response.data && response.data.email) {
           setAdminEmail(response.data.email);
       } else {
           // Fallback if backend doesn't send email (e.g. searching by ID)
           setAdminEmail('registered email'); 
       }
       setStep('SENT');
    } catch (err: any) {
       // Display specific backend error message
       setError(err.message || 'Relay failure. Check system connection.');
    } finally {
       setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#06100c] relative overflow-hidden p-6">
       <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1000')] bg-cover opacity-[0.03] grayscale invert"></div>
       
       <div className="w-full max-w-lg z-10 space-y-12">
          <div className="text-center animate-in fade-in slide-in-from-top-4 duration-700">
             <div className="w-16 h-16 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.4)] mx-auto mb-5 transform hover:scale-110 transition-transform duration-500">
                <Shield className="text-[#06100c]" size={36} strokeWidth={2.5} />
             </div>
             <h1 className="text-4xl font-black text-slate-100 tracking-tighter uppercase">Sahulat 911</h1>
             <p className="text-[#10b981] font-black text-[10px] uppercase tracking-[0.4em] mt-2 opacity-80">Security Recovery Protocol</p>
          </div>

          <div className="bg-[#0b1411] border border-[#10b981]/20 rounded-[40px] p-10 md:p-14 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#10b981]/40 to-transparent"></div>
             
             {step === 'ID' ? (
               <form onSubmit={handleSubmit} className="space-y-10 animate-in fade-in duration-300">
                  <div className="text-center space-y-4">
                     <h2 className="text-2xl font-black text-white uppercase tracking-tight">Identity Verification</h2>
                     <p className="text-sm text-slate-500 font-medium leading-relaxed">
                        Enter your Registered Admin ID. A recovery code will be dispatched to your Registered Email.
                     </p>
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Admin ID</label>
                     <div className="relative group">
                        <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981] transition-colors" size={18} />
                        <input 
                           required
                           type="text" 
                           placeholder="e.g. ADM-001"
                           className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-4 pl-12 pr-4 text-sm text-white font-bold placeholder-slate-800 outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                           value={adminId}
                           onChange={(e) => setAdminId(e.target.value)}
                        />
                     </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black text-center rounded-xl uppercase tracking-widest animate-pulse">
                      {error}
                    </div>
                  )}

                  <button 
                    disabled={isLoading}
                    className="w-full bg-[#10b981] text-[#06100c] py-5 rounded-2xl font-black text-sm tracking-[0.2em] flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-xl disabled:opacity-50 uppercase glow-emerald"
                  >
                     {isLoading ? <Loader2 className="animate-spin" size={22}/> : (
                        <>Dispatch Authorization Code <Send size={18} strokeWidth={3} /></>
                     )}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => navigate('/login')}
                    className="w-full text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] flex items-center justify-center gap-2 hover:text-white transition-colors"
                  >
                     <ArrowLeft size={14} /> Access Login Terminal
                  </button>
               </form>
             ) : (
               <div className="text-center space-y-12 animate-in zoom-in-95 duration-500">
                  <div className="relative inline-block">
                     <div className="w-24 h-24 bg-[#10b981]/10 border border-[#10b981]/20 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <Radio className="text-[#10b981] animate-pulse" size={40} />
                     </div>
                     <div className="absolute -top-1 -right-1 w-6 h-6 bg-[#10b981] rounded-full flex items-center justify-center text-[#06100c] animate-bounce">
                        <Send size={12} strokeWidth={3} />
                     </div>
                  </div>
                  
                  <div className="space-y-4">
                     <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Code Dispatched</h2>
                     <p className="text-sm text-slate-400 font-medium leading-relaxed max-w-xs mx-auto">
                     Protocol initialized for <span className="text-[#10b981] font-black">{adminId}</span>. Please check your <span className="text-white font-bold">{adminEmail}</span> account for the Recovery code.
                     </p>
                  </div>

                  <div className="space-y-4">
                    <button 
                      onClick={() => navigate(`/reset-password?id=${encodeURIComponent(adminId)}`)}
                      className="w-full bg-[#10b981] text-[#06100c] py-5 rounded-2xl font-black text-sm tracking-[0.2em] uppercase shadow-lg glow-emerald transition-all hover:scale-[1.02]"
                    >
                       Go to Recovery Entry
                    </button>
                  </div>
               </div>
             )}
          </div>
       </div>
    </div>
  );
};