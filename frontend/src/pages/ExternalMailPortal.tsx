
import React, { useState, useEffect } from 'react';
import { Mail, ArrowLeft, RefreshCw, Star, Trash2, Search, Inbox, Send, AlertCircle, ShieldCheck } from 'lucide-react';
// Fixed: Using namespace import for react-router-dom to resolve "no exported member" errors
import * as ReactRouterDOM from 'react-router-dom';

export const ExternalMailPortal: React.FC = () => {
  // Fixed: Accessing useNavigate via namespace
  const navigate = (ReactRouterDOM as any).useNavigate();
  const [mails, setMails] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMails = () => {
    setLoading(true);
    setTimeout(() => {
      const data = localStorage.getItem('sahulat_simulated_mailbox');
      if (data) {
        setMails([JSON.parse(data)]);
      }
      setLoading(false);
    }, 800);
  };

  useEffect(() => {
    fetchMails();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#202124] font-sans">
      {/* Gmail-style Header */}
      <header className="h-16 bg-white border-b flex items-center px-6 gap-8 shadow-sm">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white">
              <Mail size={18} />
           </div>
           <span className="text-xl text-[#5f6368] font-medium">WorkMail</span>
        </div>
        <div className="flex-1 max-w-2xl relative">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
           <input 
             type="text" 
             placeholder="Search mail"
             className="w-full bg-[#f1f3f4] border-transparent rounded-lg py-2.5 pl-12 pr-4 focus:bg-white focus:shadow-md transition-all outline-none"
           />
        </div>
        <div className="flex items-center gap-4 ml-auto">
           <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">TS</div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <aside className="w-64 p-4 flex flex-col gap-1 border-r bg-white">
          <button className="flex items-center gap-4 px-6 py-3 bg-[#c2e7ff] text-[#001d35] rounded-2xl font-bold text-sm mb-4 hover:shadow-md transition-all">
             <PencilIcon size={18} /> Compose
          </button>
          {[
            { icon: <Inbox size={18} />, label: 'Inbox', active: true, count: mails.length },
            { icon: <Star size={18} />, label: 'Starred' },
            { icon: <Send size={18} />, label: 'Sent' },
            { icon: <AlertCircle size={18} />, label: 'Spam' },
            { icon: <Trash2 size={18} />, label: 'Trash' },
          ].map((item, i) => (
            <div key={i} className={`flex items-center justify-between px-6 py-2 rounded-full cursor-pointer hover:bg-[#f1f3f4] transition-colors ${item.active ? 'bg-[#d3e3fd] text-[#001d35] font-bold' : 'text-[#5f6368]'}`}>
               <div className="flex items-center gap-4 text-sm uppercase tracking-tight">
                  {item.icon} {item.label}
               </div>
               {item.count ? <span className="text-xs">{item.count}</span> : null}
            </div>
          ))}
          
          <div className="mt-auto border-t pt-4">
             <button 
               onClick={() => navigate('/login')}
               className="flex items-center gap-3 px-6 py-2 text-sm text-slate-400 hover:text-slate-800 transition-colors"
             >
                <ArrowLeft size={16} /> Return to Terminal
             </button>
          </div>
        </aside>

        {/* Mail List */}
        <main className="flex-1 overflow-y-auto bg-white p-4">
           <div className="flex items-center gap-6 px-4 py-2 border-b text-[#5f6368]">
              <button onClick={fetchMails} className={`hover:bg-[#f1f3f4] p-2 rounded-full transition-all ${loading && 'animate-spin'}`}>
                 <RefreshCw size={18} />
              </button>
              <span className="text-xs font-medium">Synced with cloud relay</span>
           </div>

           <div className="mt-4 space-y-px">
              {mails.length > 0 ? mails.map((mail, i) => (
                <div key={i} className="group border-b hover:shadow-[0_1px_3px_rgba(60,64,67,0.3)] transition-all cursor-pointer bg-[#f2f6fc]">
                   <div className="flex items-center px-4 py-3 gap-4">
                      <input type="checkbox" className="rounded border-slate-300" />
                      <Star size={16} className="text-slate-300" />
                      <div className="min-w-[180px] font-bold text-sm">Sahulat 911 Terminal</div>
                      <div className="flex-1 min-w-0">
                         <span className="font-bold text-sm">{mail.subject}</span>
                         <span className="text-sm text-slate-500 ml-2 truncate">— {mail.body.slice(0, 100)}...</span>
                      </div>
                      <div className="text-xs text-slate-500 font-bold whitespace-nowrap">
                         {new Date(mail.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                   </div>
                   
                   {/* Full Mail View (Simplified) */}
                   <div className="px-16 pb-6 mt-2 space-y-4">
                      <div className="bg-white border rounded-2xl p-8 shadow-sm max-w-3xl border-emerald-100">
                         <div className="flex justify-between items-start mb-8">
                            <div>
                               <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{mail.subject}</h2>
                               <p className="text-xs text-slate-500 mt-1">To: {mail.to} &lt;{mail.to}&gt;</p>
                            </div>
                            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-100 flex items-center gap-1">
                               <ShieldCheck size={12} /> SECURE DISPATCH
                            </div>
                         </div>
                         <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line font-medium italic mb-8 border-l-4 border-emerald-500 pl-4 py-2">
                            {mail.body}
                         </div>
                         <div className="bg-slate-50 rounded-2xl p-6 border text-center space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Recovery Identification Code</p>
                            <div className="text-4xl font-black text-emerald-600 tracking-[0.3em] font-mono">{mail.code}</div>
                         </div>
                         <p className="text-[10px] text-slate-400 text-center mt-8 uppercase font-bold tracking-tighter">
                            This is an automated dispatch from the Sahulat 911 Identity Cluster. Do not reply.
                         </p>
                      </div>
                   </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                   <Inbox size={64} className="opacity-20 mb-4" />
                   <p className="font-medium">No new security dispatches received.</p>
                   <p className="text-xs mt-1">Check back in a moment or refresh.</p>
                </div>
              )}
           </div>
        </main>
      </div>
    </div>
  );
};

const PencilIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);
