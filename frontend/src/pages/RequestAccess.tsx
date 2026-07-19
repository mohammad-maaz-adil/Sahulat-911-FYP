
import React, { useState } from 'react';
// Fixed: Using namespace import for react-router-dom to resolve "no exported member" errors
import * as ReactRouterDOM from 'react-router-dom';
import { 
  ShieldAlert, 
  ArrowLeft, 
  User, 
  Mail, 
  BadgeCheck, 
  Building2, 
  FileText, 
  Upload,
  Send,
  CheckCircle2,
  Ambulance,
  Flame,
  Shield,
  Navigation
} from 'lucide-react';
import { Department } from '../types.ts';
import { api } from '../services/api.service.ts';

export const RequestAccess: React.FC = () => {
  // Fixed: Accessing useNavigate via namespace
  const navigate = (ReactRouterDOM as any).useNavigate();
  const [step, setStep] = useState<'FORM' | 'SUCCESS'>('FORM');
  const [generatedRefId, setGeneratedRefId] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    badgeId: '',
    email: '',
    department: Department.AMBULANCE,
    reason: ''
  });
  
  const [errors, setErrors] = useState({
    fullName: '',
    badgeId: ''
  });
  
  const validateName = (name: string): boolean => {
    const pattern = /^[A-Za-z\s]+$/;
    return pattern.test(name);
  };
  
  const validateIdFormat = (id: string): boolean => {
    const pattern = /^[A-Za-z]{3}-[0-9]{3}$/;
    return pattern.test(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errors
    setErrors({ fullName: '', badgeId: '' });
    let hasErrors = false;
    
    // Form validation
    if (!formData.fullName.trim()) {
      alert('Please enter your full name');
      return;
    }
    
    if (!validateName(formData.fullName)) {
      setErrors(prev => ({ ...prev, fullName: 'Name can only contain alphabets and spaces' }));
      hasErrors = true;
    }
    
    if (!formData.badgeId.trim()) {
      alert('Please enter your Badge ID');
      return;
    }
    
    if (!validateIdFormat(formData.badgeId)) {
      setErrors(prev => ({ ...prev, badgeId: 'ID must be in format: ABC-123 (3 letters, hyphen, 3 numbers)' }));
      hasErrors = true;
    }
    
    if (hasErrors) {
      return;
    }
    
    if (!formData.email.trim() || !formData.email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }
    if (!formData.reason.trim() || formData.reason.length < 20) {
      alert('Please provide a detailed reason (minimum 20 characters)');
      return;
    }
    
    try {
      const newId = `REQ-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;
      const newRequest = {
        id: newId,
        ...formData,
        status: 'PENDING' as const,
        timestamp: new Date().toISOString()
      };
      await api.requests.submit(newRequest);
      setGeneratedRefId(newId);
      setStep('SUCCESS');
    } catch (error: any) {
      console.error('Failed to submit request:', error);
      alert(`Failed to submit request: ${error.message || 'Please try again.'}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#06100c] flex flex-col items-center py-12 px-6 relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-[0.03] grayscale invert brightness-150 contrast-125"></div>
      </div>

      <div className="w-full max-w-4xl z-10">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <Shield className="text-[#06100c]" size={22} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight uppercase">Sahulat 911</span>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-slate-400 hover:text-[#10b981] font-black text-xs tracking-widest uppercase transition-all px-5 py-2.5 border border-emerald-900/20 rounded-xl bg-[#0b1411]/50 backdrop-blur"
          >
            <ArrowLeft size={16} strokeWidth={3} /> Back to Login
          </button>
        </div>

        {step === 'FORM' ? (
          <div className="space-y-12 animate-in fade-in duration-500">
            <div className="text-center md:text-left space-y-2">
              <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Admin Access Request</h1>
              <p className="text-lg text-[#10b981] font-medium opacity-80">Submit credentials for administrative authorization.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-[#0b1411]/80 backdrop-blur-xl border border-emerald-900/30 rounded-[32px] p-8 md:p-12 shadow-2xl space-y-12 relative overflow-hidden">
              {/* Identity Section */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 text-[#10b981] border-b border-emerald-900/10 pb-3">
                  <User size={20} />
                  <h3 className="font-black uppercase tracking-[0.2em] text-xs">Identity Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Sgt. Robert Chen"
                      className="w-full bg-[#06100c]/60 border border-emerald-900/30 rounded-xl py-3.5 px-5 focus:outline-none focus:border-[#10b981]/50 text-slate-200 transition-all"
                      value={formData.fullName}
                      onChange={e => {
                        setFormData({...formData, fullName: e.target.value});
                        if (errors.fullName) setErrors(prev => ({ ...prev, fullName: '' }));
                      }}
                    />
                    {errors.fullName && (
                      <p className="text-red-500 text-xs mt-1 ml-1">{errors.fullName}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official ID / Badge ID</label>
                    <input 
                      required
                      type="text" 
                      placeholder="ABC-123"
                      className="w-full bg-[#06100c]/60 border border-emerald-900/30 rounded-xl py-3.5 px-5 focus:outline-none focus:border-[#10b981]/50 text-slate-200 transition-all"
                      value={formData.badgeId}
                      onChange={e => {
                        setFormData({...formData, badgeId: e.target.value});
                        if (errors.badgeId) setErrors(prev => ({ ...prev, badgeId: '' }));
                      }}
                    />
                    {errors.badgeId && (
                      <p className="text-red-500 text-xs mt-1 ml-1">{errors.badgeId}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Department Section */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 text-[#10b981] border-b border-emerald-900/10 pb-3">
                  <Building2 size={20} />
                  <h3 className="font-black uppercase tracking-[0.2em] text-xs">Department Selection</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { id: Department.AMBULANCE, icon: <Ambulance size={24} />, label: 'AMBULANCE' },
                    { id: Department.FIRE_DEPT, icon: <Flame size={24} />, label: 'FIRE DEPT.' },
                    { id: Department.POLICE, icon: <Shield size={24} />, label: 'POLICE' },
                    { id: Department.DISPATCH, icon: <Navigation size={24} />, label: 'DISPATCH' },
                  ].map(dept => (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setFormData({...formData, department: dept.id})}
                      className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all ${
                        formData.department === dept.id 
                          ? 'bg-[#10b981]/10 border-[#10b981] text-[#10b981] shadow-lg shadow-[#10b981]/5' 
                          : 'bg-[#06100c]/40 border-emerald-900/20 text-slate-600 hover:border-emerald-500/30'
                      }`}
                    >
                      {dept.icon}
                      <span className="text-[10px] font-black tracking-widest uppercase">{dept.label}</span>
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981] transition-colors" size={18} />
                    <input 
                      required
                      type="email" 
                      placeholder="robert.chen@gov.emergency"
                      className="w-full bg-[#06100c]/60 border border-emerald-900/30 rounded-xl py-3.5 pl-12 pr-5 focus:outline-none focus:border-[#10b981]/50 text-slate-200 transition-all"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Reason Section */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 text-[#10b981] border-b border-emerald-900/10 pb-3">
                  <FileText size={20} />
                  <h3 className="font-black uppercase tracking-[0.2em] text-xs">Reason for Access</h3>
                </div>
                <div className="space-y-2">
                  <textarea 
                    required
                    rows={4}
                    placeholder="Describe your administrative duties and requirement for access..."
                    className="w-full bg-[#06100c]/60 border border-emerald-900/30 rounded-2xl py-4 px-5 focus:outline-none focus:border-[#10b981]/50 text-slate-200 resize-none transition-all placeholder-slate-700"
                    value={formData.reason}
                    onChange={e => setFormData({...formData, reason: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-8 border-t border-emerald-900/10 flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex items-center gap-3 text-slate-600 text-[9px] font-black uppercase tracking-widest">
                  <Shield size={16} /> Secure end-to-end processing
                </div>
                <button 
                  type="submit"
                  className="w-full md:w-auto bg-[#10b981] text-[#06100c] px-8 sm:px-12 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm tracking-[0.15em] sm:tracking-[0.2em] flex items-center justify-center gap-2 sm:gap-3 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] uppercase"
                >
                  <span className="truncate">Submit Application</span>
                  <Send size={18} strokeWidth={3} className="shrink-0" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center space-y-12 py-12 animate-in zoom-in-95 duration-500">
            <div className="w-28 h-28 bg-[#10b981] text-[#06100c] rounded-full flex items-center justify-center mx-auto shadow-[0_0_60px_rgba(16,185,129,0.3)]">
              <CheckCircle2 size={64} strokeWidth={3} />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl font-black text-white tracking-tighter uppercase leading-tight">Request Logged <br/> Successfully</h1>
              <p className="text-xl text-[#10b981] font-medium opacity-80 uppercase tracking-widest">Protocol status: Under Review</p>
            </div>

            <div className="bg-[#0b1411]/80 border border-emerald-900/30 rounded-[40px] p-10 md:p-12 space-y-8 shadow-2xl relative">
              <div className="space-y-4">
                 <h3 className="text-[#10b981] font-black uppercase tracking-[0.2em] text-xs border-b border-emerald-900/10 pb-3">Transmission Received</h3>
                 <p className="text-slate-400 leading-relaxed font-medium">
                   Your request for administrative credentials has been securely transmitted. A System Administrator will manually verify your documents within 24 operational hours.
                 </p>
              </div>
              
              <div className="bg-[#06100c]/60 border border-emerald-900/20 p-8 rounded-3xl space-y-3 shadow-inner">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Tracking ID</span>
                <div className="text-3xl font-black text-white tracking-tighter font-mono">{generatedRefId}</div>
              </div>

              <button 
                onClick={() => navigate('/login')}
                className="w-full bg-[#10b981] text-[#06100c] font-black py-4 sm:py-5 rounded-[20px] text-xs sm:text-sm tracking-[0.15em] sm:tracking-[0.2em] hover:scale-[1.02] transition-all uppercase shadow-xl"
              >
                <span className="truncate">Return to Login Terminal</span>
              </button>
            </div>
          </div>
        )}

        <div className="mt-20 text-center opacity-40 flex justify-center gap-12">
          <Shield size={24} className="text-slate-500" />
          <CheckCircle2 size={24} className="text-slate-500" />
          <ShieldAlert size={24} className="text-slate-500" />
        </div>
      </div>
    </div>
  );
};
