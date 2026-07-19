import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { Bell, Settings, Search, Plus, UserCircle, Menu, X, LogOut, Mail, CheckCircle, Shield } from 'lucide-react';
import { NAV_ITEMS } from '../constants.tsx';
import { useAuth } from '../services/authContext.tsx';
import { api } from '../services/api.service.ts';
import { UserRole } from '../types.ts';
import { getInitials, getAvatarColor } from '../utils/avatarHelper.ts';
import { useDebounce } from '../utils/useDebounce.ts';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = (ReactRouterDOM as any).useNavigate();
  const location = (ReactRouterDOM as any).useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasNewMail, setHasNewMail] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const shownPopupsRef = useRef(new Set());
  const [activePopup, setActivePopup] = useState<any | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const navigationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Debounced search query (500ms delay)
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  useEffect(() => {
    // Mail Check (Legacy LocalStorage)
    const checkMail = () => {
      const mailData = localStorage.getItem('sahulat_simulated_mailbox');
      if (mailData) {
        const mail = JSON.parse(mailData);
        if (Date.now() - new Date(mail.timestamp).getTime() < 1000 * 60 * 10) {
          setHasNewMail(true);
        } else {
          setHasNewMail(false);
        }
      }
    };
    checkMail();
    const interval = setInterval(checkMail, 5000);
    return () => clearInterval(interval);
  }, []);

  // Notifications Poll
  useEffect(() => {
      if (!user) return;
      const fetchNotifs = async () => {
          try {
              const data = await api.notifications.getAll();
              setNotifications(data);
              
              // Popup Logic: Show latest unread notification if it's new
              const latestUnread = data.find((n: any) => !n.read);
              if (latestUnread && !shownPopupsRef.current.has(latestUnread.id)) {
                  const age = Date.now() - new Date(latestUnread.timestamp).getTime();
                  if (age < 60000) { 
                      setActivePopup(latestUnread);
                      shownPopupsRef.current.add(latestUnread.id);
                      setTimeout(() => setActivePopup(null), 5000);
                  }
              }
          } catch(e) { console.error(e); }
      };
      fetchNotifs();
      // PERFORMANCE: Reduce polling frequency to 30s (non-critical data) to save resources
      const interval = setInterval(fetchNotifs, 30000);
      return () => clearInterval(interval);
  }, [user]);

  const handleNotificationClick = async (n: any) => {
      // Prevent rapid multiple clicks
      if (isNavigating) return;
      setIsNavigating(true);
      
      if (!n.read) {
          try {
              await api.notifications.markRead(n.id || n._id);
              setNotifications(prev => prev.map(p => (p.id === n.id || p._id === n._id) ? { ...p, read: true } : p));
          } catch(e) { console.error(e); }
      }
      setShowNotifications(false);
      
      let route = n.targetRoute || '/dashboard';
      
      // Parse incident ID from message first to determine if it's an incident notification
      const match = n.message?.match(/(INC-\d+)/);
      if (match) {
          route = '/reports'; // Always route to reports for INC lookups since global search works perfectly there
          setPendingSearch(match[1]);
      } else if (!n.targetRoute && n.type) {
          switch (n.type) {
              case 'ROSTER': route = '/shift'; break;
              case 'DISASTER': route = '/disaster'; break;
              case 'REPORT': route = '/reports'; break;
              case 'EMERGENCY': route = '/incidents'; break;
              case 'SYSTEM': route = '/dashboard'; break;
              default: route = '/dashboard';
          }
      }
      
      navigate(route);
      
      // Reset navigation lock after a short delay with cleanup
      if (navigationTimeoutRef.current) {
          clearTimeout(navigationTimeoutRef.current);
      }
      navigationTimeoutRef.current = setTimeout(() => setIsNavigating(false), 500);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
      return () => {
          if (navigationTimeoutRef.current) {
              clearTimeout(navigationTimeoutRef.current);
          }
      };
  }, []);

  // Debounced search effect - automatically dispatch search events
  useEffect(() => {
    const currentPath = location.pathname;
    const searchablePages = [
      '/dashboard', 
      '/incidents', 
      '/personnel', 
      '/units', 
      '/logs', 
      '/disaster',
      '/shift',
      '/reports'
    ];
    
    // Only dispatch if we're on a searchable page and have a query
    if (searchablePages.includes(currentPath) && debouncedSearchQuery.trim()) {
      // Sanitize search query to prevent XSS
      const sanitizedQuery = debouncedSearchQuery.trim().replace(/[<>]/g, '');
      window.dispatchEvent(new CustomEvent('globalSearch', { detail: sanitizedQuery }));
    } else if (!debouncedSearchQuery.trim()) {
      // Clear search when query is empty
      window.dispatchEvent(new CustomEvent('globalSearch', { detail: '' }));
    }
  }, [debouncedSearchQuery, location.pathname]);

  const [pendingSearch, setPendingSearch] = useState('');

  // Clear search query when navigating to a different page, unless we have a pending search
  useEffect(() => {
    if (pendingSearch) {
      setSearchQuery(pendingSearch);
      setPendingSearch('');
    } else {
      setSearchQuery('');
    }
  }, [location.pathname, pendingSearch]);

  // PERFORMANCE: Memoize notification badge count to prevent recalculation on every render
  const unreadCount = useMemo(() => 
    notifications.filter(n => !n.read).length,
    [notifications]
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // PERFORMANCE: Memoize filtered nav items to prevent recalculation on every render
  const filteredNavItems = useMemo(() => {
    return NAV_ITEMS.filter(item => {
      if (item.isAdminOnly) {
        return user?.role === UserRole.ADMIN;
      }
      return true;
    });
  }, [user]);

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-[#06100c] overflow-hidden text-[#e2e8f0]">
      <aside className="hidden md:flex w-[84px] bg-[#06100c] border-r border-[#10b981]/10 flex-col items-center py-6 z-50 shadow-2xl shrink-0">
        <div className="mb-8 cursor-pointer group" onClick={() => navigate('/dashboard')}>
           <div className="w-12 h-12 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]">
              <Shield className="text-[#06100c]" size={28} strokeWidth={2.5} />
           </div>
        </div>

        <nav className="flex-1 flex flex-col items-center gap-2 overflow-y-auto no-scrollbar w-full px-2">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center w-full py-3 rounded-xl transition-all relative ${
                location.pathname === item.path 
                  ? 'bg-[#10b981]/10 text-[#10b981]' 
                  : 'text-slate-500 hover:text-[#10b981]/70'
              }`}
            >
              {item.icon}
              <span className="text-[8px] font-black tracking-tighter mt-1">{item.label}</span>
              {location.pathname === item.path && (
                 <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#10b981] rounded-r-full shadow-[0_0_10px_#10b981]"></div>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-4 flex flex-col items-center gap-4">
           <button 
             onClick={() => navigate('/emergency')}
             className="w-12 h-12 bg-[#10b981] text-[#06100c] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-110 transition-all"
           >
             <Plus size={24} strokeWidth={3} />
           </button>
           <div className="flex flex-col items-center">
             <div className="w-2 h-2 bg-[#10b981] rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
             <span className="text-[7px] font-black text-[#10b981] mt-1 uppercase">Live</span>
           </div>
        </div>
      </aside>

      <header className="md:hidden h-16 bg-[#06100c] border-b border-[#10b981]/10 px-4 flex items-center justify-between z-50 shrink-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
           <div className="w-8 h-8 bg-gradient-to-br from-[#10b981] to-emerald-700 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <Shield className="text-[#06100c]" size={18} strokeWidth={2.5} />
           </div>
           <span className="font-black text-sm tracking-tighter">SAHULAT 911</span>
        </div>
        
        {/* --- MOBILE RIGHT ICONS --- */}
        <div className="flex items-center gap-1">
           {hasNewMail && (
             <button onClick={() => navigate('/reset-password')} className="p-2 text-[#10b981] animate-bounce">
                <Mail size={20} />
             </button>
           )}

           {/* 1. Notifications Button (Mobile) */}
           <button 
             onClick={() => setShowNotifications(!showNotifications)} 
             className={`p-2 relative ${showNotifications ? 'text-[#10b981]' : 'text-slate-400 hover:text-white'}`}
           >
              <Bell size={20} />
              {unreadCount > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-[#06100c]"></span>}
           </button>

           {/* 2. Settings Button (Mobile) */}
           <button 
             onClick={() => navigate('/settings')} 
             className="p-2 text-slate-400 hover:text-white"
           >
              <Settings size={20} />
           </button>

           {/* 3. Logout Button (Mobile) */}
           <button 
             onClick={handleLogout} 
             className="p-2 text-slate-400 hover:text-rose-500"
           >
              <LogOut size={20} />
           </button>

           {/* Divider */}
           <div className="w-[1px] h-6 bg-white/10 mx-1"></div>

           {/* Burger Menu Button */}
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-400 hover:text-[#10b981]">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-[#06100c] z-[60] flex flex-col p-8 md:hidden animate-in slide-in-from-top duration-300">
           <div className="flex justify-between items-center mb-12">
              <span className="font-black text-xl tracking-tighter text-[#10b981]">NAVIGATION</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400">
                 <X size={32} />
              </button>
           </div>
           <nav className="flex flex-col gap-6 overflow-y-auto">
              {filteredNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { navigate(item.path); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-4 text-xl font-black transition-all ${
                    location.pathname === item.path ? 'text-[#10b981]' : 'text-slate-500'
                  }`}
                >
                  <div className={location.pathname === item.path ? 'text-[#10b981]' : 'text-slate-700'}>
                    {item.icon}
                  </div>
                  {item.label}
                </button>
              ))}
              
              {/* REMOVED: Notifications button from here as requested */}
              
           </nav>
           <div className="mt-auto pt-8 border-t border-[#10b981]/10 flex flex-col gap-6">
              <div onClick={() => { navigate('/settings'); setIsMobileMenuOpen(false); }} className="flex items-center gap-4 cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-all">
                 {/* Initials-based Avatar */}
                 <div 
                   className="w-12 h-12 rounded-full border border-[#10b981]/30 flex items-center justify-center text-lg font-black text-white"
                   style={{ backgroundColor: getAvatarColor(user?.fullName) }}
                 >
                    {getInitials(user?.fullName)}
                 </div>
                 <div>
                    <p className="font-bold">{user?.fullName || 'Admin Station'}</p>
                    <p className="text-[10px] text-[#10b981] font-black uppercase">{user?.designation || 'Dispatcher'}</p>
                 </div>
              </div>
              {/* Keeping Logout here as well for Profile context, but it is also now in the header */}
              <button onClick={handleLogout} className="flex items-center gap-3 text-rose-500 font-black uppercase text-sm pl-2">
                 <LogOut size={20} /> Logout System
              </button>
           </div>
        </div>
      )}

      {/* Toast Popup */}
      {activePopup && (
        <div 
            onClick={() => handleNotificationClick(activePopup)}
            className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[200] max-w-sm w-full bg-[#0b1411] border border-[#10b981]/30 rounded-2xl p-4 shadow-2xl cursor-pointer animate-in slide-in-from-bottom-4 duration-500"
        >
            <div className="flex items-start gap-3">
               <div className={`p-2 rounded-full ${activePopup.type === 'EMERGENCY' ? 'bg-rose-500/20 text-rose-500' : 'bg-[#10b981]/20 text-[#10b981]'}`}>
                  <Bell size={20} />
               </div>
               <div className="flex-1">
                  <h4 className="text-sm font-black text-white uppercase tracking-tight">{activePopup.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{activePopup.message}</p>
               </div>
               <button onClick={(e) => { e.stopPropagation(); setActivePopup(null); }} className="text-slate-600 hover:text-white"><X size={16}/></button>
            </div>
            <div className="h-1 bg-[#10b981]/20 mt-3 rounded-full overflow-hidden">
                <div className="h-full bg-[#10b981] animate-[progress_5s_linear_forwards] w-full"></div>
            </div>
        </div>
      )}

      {/* Mobile Notifications Overlay */}
      {showNotifications && (
        <div className="md:hidden fixed inset-0 z-[150] bg-[#0b1411]/95 backdrop-blur flex flex-col p-6 animate-in slide-in-from-bottom duration-300 overflow-y-auto">
           <div className="flex justify-between items-center mb-6 shrink-0">
              <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                <Bell size={24} className="text-[#10b981]"/> Notifications
              </h3>
              <button onClick={() => setShowNotifications(false)} className="p-3 bg-[#06100c] border border-white/10 rounded-xl text-slate-500 hover:text-white"><X size={20}/></button>
           </div>
           <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 min-h-0">
              {notifications.length === 0 ? (
                 <div className="p-10 text-center text-slate-500 font-bold uppercase tracking-widest bg-[#06100c] rounded-2xl border border-white/5">No new alerts</div>
              ) : (
                 notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      className={`p-5 rounded-2xl border border-white/5 cursor-pointer active:scale-95 transition-all ${!n.read ? 'bg-[#10b981]/10 border-[#10b981]/30' : 'bg-[#06100c]'}`}
                    >
                        <div className="flex justify-between items-start mb-2">
                           <span className={`text-[10px] font-black uppercase tracking-widest ${n.type === 'EMERGENCY' ? 'text-rose-500' : 'text-[#10b981]'}`}>{n.type}</span>
                           <span className="text-[10px] text-slate-500 font-mono">{new Date(n.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                        </div>
                        <h4 className={`text-sm font-black uppercase mb-1 ${!n.read ? 'text-white' : 'text-slate-400'}`}>{n.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                    </div>
                 ))
              )}
           </div>
           {unreadCount > 0 && (
             <button 
               onClick={async () => {
                   await api.notifications.markAllRead();
                   setNotifications(prev => prev.map(n => ({...n, read: true})));
               }}
               className="mt-6 w-full py-4 bg-[#06100c] border border-[#10b981]/20 rounded-xl text-[#10b981] font-black uppercase tracking-widest text-xs shrink-0"
             >
               Mark all read
             </button>
           )}
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="hidden md:flex h-[72px] bg-[#06100c] border-b border-[#10b981]/5 px-4 md:px-6 lg:px-8 items-center justify-between z-40 shrink-0">
           <div className="flex-1 max-w-lg">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#10b981] transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Search across all pages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#111815] border border-[#10b981]/10 rounded-xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-[#10b981]/30 transition-all text-sm placeholder-slate-600"
                />
              </div>
           </div>

           <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                 {hasNewMail && (
                    <button 
                      onClick={() => navigate('/reset-password')}
                      className="p-2 text-[#10b981] relative group"
                      title="New Secure Transmission"
                    >
                       <Mail size={20} className="animate-pulse" />
                       <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#06100c]"></span>
                    </button>
                 )}
                 <div className="relative">
                     <button 
                       className={`p-2 transition-colors relative ${showNotifications ? 'text-[#10b981]' : 'text-slate-400 hover:text-[#10b981]'}`} 
                       title="Alerts"
                       onClick={() => setShowNotifications(!showNotifications)}
                     >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                           <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-[#06100c] flex items-center justify-center text-[8px] font-black text-white">{unreadCount}</span>
                        )}
                     </button>
                     
                     {/* Notification Dropdown */}
                     {showNotifications && (
                        <div className="absolute right-0 top-full mt-4 w-80 bg-[#0b1411] border border-[#10b981]/20 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in slide-in-from-top-2">
                           <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#0d1f17]">
                              <span className="text-xs font-black text-white uppercase tracking-widest">Notifications</span>
                              {unreadCount > 0 && (
                                <button 
                                  onClick={async () => {
                                      await api.notifications.markAllRead();
                                      setNotifications(prev => prev.map(n => ({...n, read: true})));
                                  }}
                                  className="text-[9px] font-bold text-[#10b981] hover:underline"
                                >
                                  Mark all read
                                </button>
                              )}
                           </div>
                           <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                              {notifications.length === 0 ? (
                                 <div className="p-8 text-center text-slate-500 text-[10px] font-bold uppercase tracking-wide">No new alerts</div>
                              ) : (
                                 notifications.map(n => (
                                    <div 
                                      key={n.id} 
                                      onClick={() => handleNotificationClick(n)}
                                      className={`p-4 border-b border-white/5 cursor-pointer hover:bg-[#10b981]/5 transition-colors ${!n.read ? 'bg-[#10b981]/5' : ''}`}
                                    >
                                       <div className="flex justify-between items-start mb-1">
                                          <span className={`text-[10px] font-black uppercase ${n.type === 'EMERGENCY' ? 'text-rose-500' : 'text-[#10b981]'}`}>{n.type}</span>
                                          <span className="text-[9px] text-slate-500">{new Date(n.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                       </div>
                                       <h4 className={`text-xs font-bold ${!n.read ? 'text-white' : 'text-slate-400'}`}>{n.title}</h4>
                                       <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{n.message}</p>
                                    </div>
                                 ))
                              )}
                           </div>
                        </div>
                     )}
                 </div>
                 <button 
                    onClick={() => navigate('/settings')}
                    className="p-2 text-slate-400 hover:text-[#10b981]"
                    title="Settings"
                 >
                    <Settings size={20} />
                 </button>
                 <button 
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                    title="Logout System"
                 >
                    <LogOut size={20} />
                 </button>
              </div>

              <div className="h-8 w-[1px] bg-[#10b981]/10"></div>

              <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/settings')}>
                 <div className="text-right">
                    <p className="text-sm font-bold text-slate-100">{user?.fullName || 'Admin Station'}</p>
                    <p className="text-[10px] text-[#10b981] font-black tracking-widest uppercase">{user?.designation || 'Senior Dispatcher'}</p>
                 </div>
                 {/* Initials-based Avatar */}
                 <div 
                   className="w-10 h-10 rounded-full bg-gradient-to-br border border-[#10b981]/30 flex items-center justify-center text-sm font-black text-white"
                   style={{ backgroundColor: getAvatarColor(user?.fullName) }}
                 >
                    {getInitials(user?.fullName)}
                 </div>
              </div>
           </div>
        </header>

        <main className="flex-1 overflow-y-auto no-scrollbar bg-[#06100c] p-4 md:p-10 min-h-0">
           {children}
        </main>
        
        <nav className="md:hidden h-16 bg-[#0b1411] border-t border-[#10b981]/10 flex items-center justify-around z-50 shrink-0 px-2">
          {filteredNavItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center transition-all px-2 ${
                location.pathname === item.path ? 'text-[#10b981]' : 'text-slate-500'
              }`}
            >
              <div className={location.pathname === item.path ? 'scale-110' : ''}>
                {React.cloneElement(item.icon as React.ReactElement<any>, { size: 20 })}
              </div>
              <span className="text-[8px] font-black mt-1 uppercase tracking-tighter">{item.label}</span>
            </button>
          ))}
          <button 
             onClick={() => navigate('/emergency')}
             className="w-12 h-12 bg-[#10b981] text-[#06100c] rounded-full flex items-center justify-center -translate-y-4 shadow-2xl border-4 border-[#06100c] glow-emerald"
           >
             <Plus size={24} strokeWidth={3} />
           </button>
        </nav>
      </div>
    </div>
  );
};