import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { Asterisk, Lock, CheckCircle2, Loader2, Eye, EyeOff, ShieldAlert, ArrowRight, Shield as ShieldIcon, KeyRound, Mail, X, Timer, RefreshCw } from 'lucide-react';
import { api } from '../services/api.service.ts';
import { useAuth } from '../services/authContext.tsx';

export const ResetPassword: React.FC = () => {
  const navigate = (ReactRouterDOM as any).useNavigate();
  const location = (ReactRouterDOM as any).useLocation();
  const { user } = useAuth();
  
  const searchParams = new URLSearchParams(location.search);
  const isForced = searchParams.get('mode') === 'force';
  // Get ID from URL for non-forced flow
  const urlAdminId = searchParams.get('id') || '';
  
  const [internalStep, setInternalStep] = useState<'OTP' | 'PASSWORD' | 'SUCCESS'>(isForced ? 'PASSWORD' : 'OTP');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  
  const [showSimNotification, setShowSimNotification] = useState(false);
  const [simMail, setSimMail] = useState<any>(null);

  // --- NEW: Timer & Resend Logic ---
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Only run timer in OTP step
    if (internalStep === 'OTP' && timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [timeLeft, internalStep]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleResendOtp = async () => {
    if (!urlAdminId) return;
    setIsLoading(true);
    setError('');
    
    try {
      await api.auth.initiateReset(urlAdminId);
      // Reset Timer
      setTimeLeft(120);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setIsLoading(false);
    }
  };
  // ---------------------------------

  useEffect(() => {
    const checkMailbox = () => {
       const mailData = localStorage.getItem('sahulat_simulated_mailbox');
       if (mailData) {
          const mail = JSON.parse(mailData);
          if (Date.now() - new Date(mail.timestamp).getTime() < 1000 * 60 * 10) {
             setSimMail(mail);
             setShowSimNotification(true);
          }
       }
    };
    
    if (!isForced) {
      checkMailbox();
      window.addEventListener('storage', checkMailbox);
      return () => window.removeEventListener('storage', checkMailbox);
    }
  }, [isForced]);

  const [formData, setFormData] = useState({
    code: '',
    password: '',
    confirm: ''
  });

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!urlAdminId) {
        setError('Session lost. Please restart forgot password process.');
        setIsLoading(false);
        return;
    }

    try {
      // Call Backend to Verify OTP
      await api.auth.verifyOtp(urlAdminId, formData.code);
      setInternalStep('PASSWORD');
      setShowSimNotification(false);
    } catch (err: any) {
      setError(err.message || 'Verification failure.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm) {
      setError('Credentials do not match. Re-verify password entry.');
      return;
    }

    setIsLoading(true);
    try {
      // FIX: Pass a single object to match api.service.ts
      const response = await api.auth.resetPassword({
        adminId: isForced ? undefined : urlAdminId,
        code: formData.code,
        newPassword: formData.password,
        confirmPassword: formData.confirm,
        forcedUserId: isForced ? user?.id : undefined
      });
      
      if (response.status === 'success') {
        setInternalStep('SUCCESS');
      } else {
        setError(response.message || 'Security protocol rejected the modification.');
      }
    } catch (err: any) {
      setError(err.message || 'System synchronization error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#06100c] relative overflow-hidden p-4">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1000')] bg-cover opacity-[0.03] grayscale invert"></div>
      
      {showSimNotification && simMail && (
        <div className="fixed bottom-6 right-6 z-[100] w-full max-w-md animate-in slide-in-from-bottom-10 duration-500">
           <div className="bg-[#0d1f17] border border-[#10b981]/40 rounded-3xl p-6 shadow-[0_30px_60px_rgba(0,0,0,0.6)] glow-emerald relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#10b981]"></div>
              
              <div className="flex justify-between items-start mb-4">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#10b981]/10 flex items-center justify-center text-[#10b981]">
                      <Mail className="animate-pulse" size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Incoming Secure Dispatch</span>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Transmission: Verified SSL/TLS</p>
                    </div>
                 </div>
                 <button onClick={() => setShowSimNotification(false)} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-600 hover:text-white transition-colors">
                    <X size={16}/>
                 </button>
              </div>

              <div className="bg-[#06100c]/80 border border-white/5 rounded-2xl p-5 space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
                 <div className="pb-3 border-b border-white/5">
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">From: <span className="text-[#10b981]">SAHULAT-911-IDENTITY-CONTROL</span></p>
                    <p className="text-xs font-black text-white">{simMail.subject}</p>
                 </div>
                 <div className="text-[11px] text-slate-300 leading-relaxed font-medium whitespace-pre-line italic">
                    {simMail.body}
                 </div>
                 <div className="py-3 px-4 bg-[#10b981]/5 rounded-xl border border-[#10b981]/20 flex justify-between items-center">
                    <span className="text-[10px] font-black text-[#10b981] uppercase tracking-widest">Active OTP</span>
                    <span className="text-xl font-black text-white tracking-[0.4em] ml-2">{simMail.code}</span>
                 </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center opacity-60">
                 <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">Terminal: Karachi Sector-7</span>
                 <span className="text-[8px] font-black text-emerald-500/50 uppercase">Encryption: AES-256</span>
              </div>
           </div>
        </div>
      )}

      <div className="w-full max-w-lg z-10 space-y-8">
        <div className="text-center animate-in fade-in slide-in-from-top-4 duration-700">
           <div className="w-16 h-16 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.4)] mx-auto mb-5 transform hover:scale-110 transition-transform duration-500">
              <ShieldIcon className="text-[#06100c]" size={36} strokeWidth={2.5} />
           </div>
           <h1 className="text-3xl md:text-4xl font-black text-slate-100 tracking-tighter uppercase">
             {isForced ? 'Identity Initialization' : (internalStep === 'PASSWORD' ? 'Credential Update' : 'Access Authorization')}
           </h1>
           <p className="text-[#10b981] font-black text-[10px] uppercase tracking-[0.4em] mt-2 opacity-80">
             {isForced ? 'Enforcing Access Protocol' : 'Identity Verification Required'}
           </p>
        </div>

        <div className="bg-[#0b1411] border border-[#10b981]/20 rounded-[32px] p-8 md:p-12 shadow-2xl relative animate-in zoom-in-95 duration-500 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#10b981]/30 to-transparent"></div>
          
          {internalStep === 'OTP' && (
            <form onSubmit={handleVerifyOtp} className="space-y-8 animate-in fade-in duration-300">
               <div className="text-center space-y-3">
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Recovery Code Entry</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                     Enter 6-digit recovery code dispatched to your registered Gmail account. 
                  </p>
               </div>
               
               <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                     <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Terminal Authentication Code</label>
                     {/* TIMER DISPLAY */}
                     <div className="flex items-center gap-1.5 text-[10px] font-mono font-black text-[#10b981]">
                        <Timer size={12} />
                        <span>{formatTime(timeLeft)}</span>
                     </div>
                  </div>
                  <input 
                    required
                    maxLength={6}
                    autoFocus
                    type="text" 
                    placeholder="ENTER CODE"
                    className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-4 px-4 text-center text-xl md:text-3xl font-black text-[#10b981] tracking-[0.4em] placeholder-slate-900 outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.replace(/\D/g,'')})}
                  />
               </div>

               {/* RESEND BUTTON */}
               <div className="text-right">
                  <button 
                    type="button"
                    onClick={handleResendOtp}
                    disabled={!canResend || isLoading}
                    className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ml-auto transition-all ${canResend ? 'text-[#10b981] hover:text-[#00f59b] hover:scale-105 cursor-pointer' : 'text-slate-700 cursor-not-allowed opacity-50'}`}
                  >
                     {isLoading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                     Resend Code
                  </button>
               </div>

               {error && (
                 <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black uppercase tracking-widest rounded-xl">
                    <ShieldAlert size={14} className="shrink-0 mt-0.5"/> {error}
                 </div>
               )}
               <button 
                 disabled={isLoading || formData.code.length !== 6}
                 className="w-full bg-[#10b981] text-[#06100c] py-4 rounded-xl font-black text-xs md:text-sm tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl disabled:opacity-30 uppercase"
               >
                  {isLoading ? <Loader2 className="animate-spin" size={20}/> : 'Authorize Identity'}
               </button>
            </form>
          )}

          {internalStep === 'PASSWORD' && (
            <form onSubmit={handleSetPassword} className="space-y-6 md:space-y-8 animate-in slide-in-from-right-4 duration-500">
               <div className="space-y-6">
                 {isForced && (
                    <div className="p-5 bg-[#10b981]/5 border border-[#10b981]/10 rounded-2xl space-y-2 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-2 opacity-5 scale-150"><ShieldIcon size={40}/></div>
                       <div className="flex items-center gap-2 text-[#10b981]">
                          <ShieldIcon size={14} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Initialization Protocol</span>
                       </div>
                       <p className="text-xs text-slate-400 leading-relaxed font-medium">
                          New terminal deployment detected. You must establish unique system credentials to access the 911 command dashboard.
                       </p>
                    </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Establish New Master Secret</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981]" size={18} />
                      <input 
                        required
                        type={showPass ? 'text' : 'password'} 
                        placeholder="8+ complex characters"
                        className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-4 pl-12 pr-12 text-sm text-white font-bold outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-[#10b981] transition-colors"
                      >
                        {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                      </button>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Confirm Secret Key</label>
                    <div className="relative group">
                       <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981]" size={18} />
                       <input 
                         required
                         type={showPass ? 'text' : 'password'} 
                         placeholder="Re-enter to finalize"
                         className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-4 pl-12 pr-4 text-sm text-white font-bold outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                         value={formData.confirm}
                         onChange={(e) => setFormData({...formData, confirm: e.target.value})}
                       />
                    </div>
                 </div>
               </div>

               {error && (
                 <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black uppercase tracking-widest rounded-xl leading-relaxed">
                    <ShieldAlert size={14} className="shrink-0 mt-0.5"/> {error}
                 </div>
               )}

               <button 
                 disabled={isLoading}
                 className="w-full bg-[#10b981] text-[#06100c] py-4 rounded-xl font-black text-xs md:text-sm tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl disabled:opacity-50 uppercase"
               >
                  {isLoading ? <Loader2 className="animate-spin" size={20}/> : (
                     <>Finalize Secure Secret <ArrowRight size={18} strokeWidth={3} /></>
                  )}
               </button>
            </form>
          )}

          {internalStep === 'SUCCESS' && (
            <div className="text-center space-y-10 md:space-y-12 animate-in fade-in zoom-in duration-300">
              <div className="w-24 h-24 bg-[#10b981] text-[#06100c] rounded-full flex items-center justify-center mx-auto shadow-[0_0_60px_rgba(16,185,129,0.3)] border-8 border-[#0b1411]">
                <CheckCircle2 size={48} strokeWidth={3} />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Identity Synced</h2>
                <p className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest leading-relaxed px-4">
                  New administrative credentials have been hashed and deployed to the central directory. Access permitted.
                </p>
              </div>
              <button 
                onClick={() => navigate('/login')}
                className="w-full bg-[#10b981] text-[#06100c] py-5 rounded-[20px] font-black text-sm tracking-widest uppercase shadow-xl glow-emerald hover:scale-[1.02] transition-transform"
              >
                Access Command Hub
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};