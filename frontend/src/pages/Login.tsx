import React, { useState } from 'react';
// Fixed: Using namespace import for react-router-dom to resolve "no exported member" errors
import * as ReactRouterDOM from 'react-router-dom';
import { Asterisk, Lock, Contact, Eye, EyeOff, Loader2, LogIn, Shield } from 'lucide-react';
import { useAuth } from '../services/authContext.tsx';

export const Login: React.FC = () => {
  const { login } = useAuth();
  // Fixed: Accessing useNavigate via namespace
  const navigate = (ReactRouterDOM as any).useNavigate();
  const [credentials, setCredentials] = useState({ adminId: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const dbUser = await login(credentials.adminId, credentials.password);
      if (dbUser) {
        // If the user must reset their password, force them to the reset page
        if (dbUser.mustResetPassword) {
          navigate('/reset-password?mode=force');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError('Authorization failed. Invalid credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'System error encountered during authentication.');
    } finally {
      // Fix: Ensure loading state is cleared regardless of success or failure
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#06100c] relative overflow-hidden font-sans select-none">
      {/* Background Tactical Map Layer */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-[0.07] grayscale invert brightness-150 contrast-125"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#06100c]/40 via-transparent to-[#06100c]"></div>
      </div>

      {/* Login Container */}
      <div className="w-full max-w-[440px] px-6 z-10 flex flex-col items-center">
        {/* Logo Section */}
        <div className="mb-10 text-center animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="w-16 h-16 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.4)] mx-auto mb-5 transform hover:scale-110 transition-transform duration-500">
            <Shield className="text-[#06100c]" size={36} strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-1">Sahulat 911</h1>
          <p className="text-[#10b981] font-bold text-[10px] tracking-[0.3em] uppercase opacity-90">Admin Secure Portal</p>
        </div>

        {/* Card Section */}
        <div className="w-full bg-[#0b1411]/80 backdrop-blur-xl border border-emerald-900/30 rounded-[24px] p-8 md:p-10 shadow-2xl relative animate-in fade-in zoom-in-95 duration-500">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-0.5">Admin ID</label>
              <div className="relative group">
                <Contact className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/40 group-focus-within:text-[#10b981] transition-colors" size={18} />
                <input 
                  required
                  type="text" 
                  placeholder="Enter your credentials"
                  className="w-full bg-[#06100c]/60 border border-emerald-900/40 rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-[#10b981]/50 transition-all text-slate-200 text-sm font-medium placeholder-slate-700"
                  value={credentials.adminId}
                  onChange={e => setCredentials({...credentials, adminId: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <button 
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-[10px] text-[#10b981] font-bold hover:underline opacity-80"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/40 group-focus-within:text-[#10b981] transition-colors" size={18} />
                <input 
                  required
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="••••••••"
                  className="w-full bg-[#06100c]/60 border border-emerald-900/40 rounded-xl py-3.5 pl-12 pr-12 focus:outline-none focus:border-[#10b981]/50 transition-all text-slate-200 text-sm font-medium placeholder-slate-700"
                  value={credentials.password}
                  onChange={e => setCredentials({...credentials, password: e.target.value})}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-[#10b981] transition-colors px-1"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 py-1">
              <div 
                onClick={() => setRememberMe(!rememberMe)}
                className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer transition-all ${
                  rememberMe ? 'bg-[#10b981] border-[#10b981]' : 'bg-[#06100c] border-emerald-900/50'
                }`}
              >
                {rememberMe && <div className="w-2 h-2 bg-[#06100c] rounded-sm"></div>}
              </div>
              <span className="text-xs text-slate-400 font-medium cursor-pointer" onClick={() => setRememberMe(!rememberMe)}>
                Remember this terminal
              </span>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black rounded-lg text-center uppercase tracking-widest animate-in fade-in slide-in-from-top-1">
                {error}
              </div>
            )}

            <button 
              disabled={isLoading}
              className="w-full bg-[#10b981] hover:bg-[#00f59b] text-[#06100c] font-black py-3 sm:py-4 rounded-xl flex items-center justify-center gap-2 sm:gap-3 transition-all transform active:scale-95 disabled:opacity-50 shadow-[0_10px_25px_rgba(16,185,129,0.25)] text-xs sm:text-sm tracking-[0.1em] uppercase"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : (
                <>
                  <span className="truncate">SECURE ACCESS</span>
                  <LogIn size={16} strokeWidth={3} className="shrink-0" />
                </>
              )}
            </button>

            <div className="pt-6 space-y-5 text-center">
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">
                Access limited to authorized personnel only.
              </p>
              
              <button 
                type="button"
                onClick={() => navigate('/request-access')}
                className="w-full py-2 sm:py-2.5 px-3 sm:px-4 border border-emerald-900/40 rounded-full text-[9px] sm:text-[10px] font-black text-[#10b981] hover:bg-emerald-500/5 hover:border-emerald-500/40 transition-all uppercase tracking-[0.1em] sm:tracking-[0.15em] truncate"
              >
                <span className="truncate">Request System Access</span>
              </button>
            </div>
          </form>
        </div>

        {/* Global System Footer */}
        <div className="mt-12 w-full flex flex-row justify-between items-center text-[9px] text-slate-600 font-bold uppercase tracking-[0.2em] px-2 opacity-60">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-1.5 bg-[#10b981] rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
            <span>System Operational</span>
          </div>
          <span>V4.8.2-Stable</span>
        </div>
      </div>
    </div>
  );
};