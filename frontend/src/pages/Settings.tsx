import React, { useState, useEffect } from 'react';
import { User as UserIcon, Shield, Lock, Save, Check, Loader2, X, Eye, EyeOff, ShieldAlert, KeyRound } from 'lucide-react';
import { useAuth } from '../services/authContext.tsx';
import { api } from '../services/api.service.ts';
import { getInitials, getAvatarColor } from '../utils/avatarHelper.ts';

export const Settings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('INFO');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });
  const [showPass, setShowPass] = useState({ current: false, new: false });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);

  // Local form state for profile info
  const [formData, setFormData] = useState({
    fullName: '',
    designation: '',
    email: '',
    phoneNumber: '',
    shiftSchedule: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        designation: user.designation || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        shiftSchedule: user.shiftSchedule || 'Evening (16:00 - 00:00)'
      });
    }
  }, [user]);

  const handleDiscard = () => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        designation: user.designation || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        shiftSchedule: user.shiftSchedule || 'Evening (16:00 - 00:00)'
      });
      setSaveSuccess(false);
      setSaveError('');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError('');
    
    try {
      await updateProfile(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Save failed", err);
      setSaveError(err.message || 'Failed to save profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (passForm.new !== passForm.confirm) {
      setPassError('New passwords do not match.');
      return;
    }

    setPassLoading(true);
    try {
      // FIXED: Use Real API endpoint
      await api.auth.changePassword(passForm.current, passForm.new);
      
      setPassSuccess(true);
      setPassForm({ current: '', new: '', confirm: '' });
      setTimeout(() => {
        setPassSuccess(false);
        setIsPasswordModalOpen(false);
      }, 2000);
    } catch (err: any) {
      setPassError(err.message || 'Failed to update password.');
    } finally {
      setPassLoading(false);
    }
  };

  const hasChanges = user && (
    formData.fullName !== user.fullName ||
    formData.designation !== user.designation ||
    formData.email !== user.email ||
    formData.phoneNumber !== user.phoneNumber ||
    formData.shiftSchedule !== user.shiftSchedule ||
    formData.avatar !== user.avatar
  );

  return (
    <div className="space-y-10 max-w-6xl mx-auto animate-in fade-in duration-500 pb-20 text-[#e2e8f0]">
      <div className="flex justify-between items-start">
         <div>
            <h1 className="text-3xl font-black text-white tracking-tighter">Account & Profile Settings</h1>
            <p className="text-slate-500 font-medium">Manage your administrative profile and security preferences</p>
         </div>
         {saveSuccess && (
           <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-in slide-in-from-top-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
             <Check size={16} /> PROFILE SYNCED
           </div>
         )}
         {saveError && (
           <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-in slide-in-from-top-2">
             <ShieldAlert size={16} /> {saveError}
           </div>
         )}
      </div>

      <div className="flex gap-10 border-b border-[#10b981]/5">
         <button 
           onClick={() => setActiveTab('INFO')}
           className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
             activeTab === 'INFO' ? 'text-[#10b981] border-b-2 border-[#10b981]' : 'text-slate-500'
           }`}
         >
           <UserIcon size={16}/> Personal Info
         </button>
         <button 
           onClick={() => setActiveTab('SECURITY')}
           className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
             activeTab === 'SECURITY' ? 'text-[#10b981] border-b-2 border-[#10b981]' : 'text-slate-500'
           }`}
         >
           <Shield size={16}/> Security
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
         <div className="bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] p-8 space-y-8 flex flex-col items-center shadow-2xl">
            {/* Initials-based Avatar */}
            <div className="relative">
               <div 
                 className="w-40 h-40 rounded-full bg-gradient-to-br from-[#10b981]/40 to-[#06100c] p-1 shadow-[0_0_40px_rgba(16,185,129,0.2)] flex items-center justify-center"
                 style={{ backgroundColor: getAvatarColor(user?.fullName) }}
               >
                  <div className="w-full h-full rounded-full flex items-center justify-center text-5xl font-black text-white tracking-tight">
                     {getInitials(user?.fullName)}
                  </div>
               </div>
            </div>

            <div className="text-center space-y-1">
               <h2 className="text-2xl font-black text-white">{formData.fullName || 'New Station Admin'}</h2>
               <p className="text-[10px] font-black text-[#10b981] uppercase tracking-[0.2em]">{formData.designation || 'Level 1 Personnel'}</p>
            </div>

            <div className="w-full pt-8 border-t border-[#10b981]/5 space-y-4">
               <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-600 uppercase">Employee ID</span>
                  <span className="text-xs font-black text-slate-200 font-mono tracking-tighter">{user?.badgeId}</span>
               </div>
               <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-600 uppercase">Access Level</span>
                  <span className="text-[9px] font-black bg-[#10b981]/10 text-[#10b981] px-2 py-0.5 rounded border border-[#10b981]/20">{user?.role}</span>
               </div>
            </div>
         </div>

         <div className="lg:col-span-2 space-y-8">
            <div className={`bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] p-10 space-y-8 shadow-2xl transition-all ${activeTab !== 'INFO' && 'opacity-40 pointer-events-none'}`}>
               <h3 className="text-xl font-black text-white tracking-tighter">Profile Details</h3>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Full Name</label>
                     <input 
                       type="text" 
                       value={formData.fullName} 
                       onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                       className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-3.5 px-5 text-sm font-bold text-slate-200 focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Designation</label>
                     <input 
                       type="text" 
                       value={formData.designation} 
                       onChange={(e) => setFormData({...formData, designation: e.target.value})}
                       className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-3.5 px-5 text-sm font-bold text-slate-200 focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Employee ID</label>
                     <input 
                       type="text" 
                       value={user?.badgeId || ''} 
                       className="w-full bg-[#06100c] border border-slate-800 text-slate-500 rounded-xl py-3.5 px-5 text-sm font-bold opacity-60 cursor-not-allowed" 
                       readOnly 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Work Email</label>
                     <input 
                       type="text" 
                       value={formData.email} 
                       onChange={(e) => setFormData({...formData, email: e.target.value})}
                       className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-3.5 px-5 text-sm font-bold text-slate-200 focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Phone Number</label>
                     <input 
                       type="text" 
                       value={formData.phoneNumber} 
                       onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                       className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-3.5 px-5 text-sm font-bold text-slate-200 focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Shift Schedule</label>
                     <select 
                       value={formData.shiftSchedule}
                       onChange={(e) => setFormData({...formData, shiftSchedule: e.target.value})}
                       className="w-full bg-[#06100c] border border-[#10b981]/10 rounded-xl py-3.5 px-5 text-sm font-bold text-slate-200 appearance-none focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                     >
                        <option>Morning (08:00 - 16:00)</option>
                        <option>Evening (16:00 - 00:00)</option>
                        <option>Night (00:00 - 08:00)</option>
                     </select>
                  </div>
               </div>

               <div className="flex justify-end gap-4 pt-6">
                  <button 
                    onClick={handleDiscard}
                    className={`px-8 py-3 rounded-xl text-xs font-black uppercase text-slate-400 border border-slate-800 transition-all active:scale-95 ${!hasChanges && 'opacity-30 cursor-not-allowed'} hover:text-white`}
                    disabled={!hasChanges || isSaving}
                  >
                    Discard Changes
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={isSaving || !hasChanges}
                    className={`px-8 py-3 bg-[#10b981] text-[#06100c] rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all flex items-center justify-center gap-2 min-w-[160px] ${(!hasChanges && !isSaving) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                  >
                    {isSaving ? <Loader2 className="animate-spin" size={16} /> : <><Save size={16} /> Save Profile</>}
                  </button>
               </div>
            </div>

            <div className={`bg-[#0b1411] border border-[#10b981]/10 rounded-[32px] p-10 space-y-8 shadow-2xl transition-all ${activeTab !== 'SECURITY' && 'opacity-40 pointer-events-none hidden lg:block'}`}>
               <div className="flex justify-between items-center">
                  <div>
                     <h3 className="text-xl font-black text-white tracking-tighter">Security & Login</h3>
                     <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Manage credentials and station access</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div 
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="bg-[#06100c] border border-[#10b981]/5 p-6 rounded-2xl flex items-center gap-5 group hover:border-[#10b981]/20 transition-all cursor-pointer"
                  >
                     <div className="w-12 h-12 bg-emerald-500/10 text-[#10b981] rounded-xl flex items-center justify-center group-hover:bg-[#10b981] group-hover:text-[#06100c] transition-all"><Lock size={20}/></div>
                     <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">Password Management</h4>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Manual Credential Reset</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#06100c]/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-[#0b1411] border border-[#10b981]/20 rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-500">
              <div className="bg-[#0d1f17] border-b border-[#10b981]/10 px-8 py-6 flex justify-between items-center">
                 <div className="flex items-center gap-4 text-[#10b981]">
                    <KeyRound size={24} />
                    <h3 className="text-xl font-black text-white tracking-tighter uppercase">Credential Authorization</h3>
                 </div>
                 <button 
                   onClick={() => setIsPasswordModalOpen(false)}
                   className="p-2 bg-[#06100c] border border-slate-800 text-slate-500 rounded-xl hover:text-white transition-all"
                 >
                    <X size={20} />
                 </button>
              </div>

              <form onSubmit={handlePasswordChange} className="p-8 space-y-6">
                 {passSuccess ? (
                    <div className="py-12 text-center space-y-6 animate-in zoom-in duration-500">
                       <div className="w-20 h-20 bg-emerald-500 text-[#06100c] rounded-full flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                          <Check size={40} strokeWidth={4} />
                       </div>
                       <div>
                          <h4 className="text-2xl font-black text-white uppercase tracking-tighter">Security Updated</h4>
                          <p className="text-xs text-slate-500 font-bold uppercase mt-2">New credentials have been successfully established.</p>
                       </div>
                    </div>
                 ) : (
                    <>
                       <div className="space-y-4">
                          <div className="space-y-1.5">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Current Secret</label>
                             <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981]" size={16} />
                                <input 
                                  required
                                  type={showPass.current ? 'text' : 'password'}
                                  className="w-full bg-[#06100c] border border-emerald-900/30 rounded-xl py-3.5 pl-12 pr-12 text-sm font-bold text-white focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                                  value={passForm.current}
                                  onChange={e => setPassForm({...passForm, current: e.target.value})}
                                />
                                <button type="button" onClick={() => setShowPass({...showPass, current: !showPass.current})} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 hover:text-white">
                                   {showPass.current ? <EyeOff size={16}/> : <Eye size={16}/>}
                                </button>
                             </div>
                          </div>

                          <div className="space-y-1.5">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">New Terminal Password</label>
                             <div className="relative group">
                                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#10b981]" size={16} />
                                <input 
                                  required
                                  type={showPass.new ? 'text' : 'password'}
                                  placeholder="8+ complex characters"
                                  className="w-full bg-[#06100c] border border-emerald-900/30 rounded-xl py-3.5 pl-12 pr-12 text-sm font-bold text-white focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                                  value={passForm.new}
                                  onChange={e => setPassForm({...passForm, new: e.target.value})}
                                />
                                <button type="button" onClick={() => setShowPass({...showPass, new: !showPass.new})} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 hover:text-white">
                                   {showPass.new ? <EyeOff size={16}/> : <Eye size={16}/>}
                                </button>
                             </div>
                          </div>

                          <div className="space-y-1.5">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Re-Verify Password</label>
                             <input 
                               required
                               type={showPass.new ? 'text' : 'password'}
                               className="w-full bg-[#06100c] border border-emerald-900/30 rounded-xl py-3.5 px-5 text-sm font-bold text-white focus:outline-none focus:border-[#10b981]/40 transition-all shadow-inner"
                               value={passForm.confirm}
                               onChange={e => setPassForm({...passForm, confirm: e.target.value})}
                             />
                          </div>
                       </div>

                       {passError && (
                          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black rounded-lg uppercase tracking-widest flex items-center gap-3">
                             <ShieldAlert size={14}/> {passError}
                          </div>
                       )}

                       <div className="pt-4 flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setIsPasswordModalOpen(false)}
                            className="flex-1 py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] text-slate-600 border border-slate-800 hover:text-white transition-all"
                          >
                             Abort
                          </button>
                          <button 
                            disabled={passLoading}
                            className="flex-2 bg-[#10b981] text-[#06100c] py-4 px-8 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 min-w-[200px]"
                          >
                             {passLoading ? <Loader2 className="animate-spin mx-auto" size={18}/> : 'Authorize Update'}
                          </button>
                       </div>
                    </>
                 )}
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
export default Settings;
