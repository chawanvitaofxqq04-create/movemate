"use client";

import Link from "next/link";
import { Globe, User, ChevronDown, LogOut, LayoutDashboard, Bell, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/i18n/LanguageContext";

export function TopNavbar() {
  const router = useRouter();
  const { t, locale, setLocale } = useLanguage();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [notifications, setNotifications] = useState<{id: string, message: string, time: string, isRead: boolean}[]>([]);

  const playNotificationSound = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.log("Audio play failed (browser policy):", e));
  };

  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (data) setProfile(data);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
      if (session?.user) fetchProfile(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Presence Tracking
  useEffect(() => {
    if (!user) return;
    
    const channel = supabase.channel('online-users', {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    // Handle sync and broadcast to other components via DOM event
    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState();
      window.dispatchEvent(new CustomEvent('presenceSync', { detail: Object.keys(state) }));
    });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({ online_at: new Date().toISOString() });
      }
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Notifications Tracking
  useEffect(() => {
    if (!user || !profile) return;
    
    const channelName = `navbar-notifications-${user.id}-${Date.now()}`;
    const filter = profile.role === 'customer' ? `customer_id=eq.${user.id}` : undefined;
    
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        let newMessage = null;
        
        if (profile.role === 'driver' && payload.eventType === 'INSERT') {
          const idShort = payload.new.id.split('-')[0].toUpperCase();
          newMessage = `มีงานใหม่เข้ามารอให้คุณรับ: #${idShort}`;
        } else if (profile.role === 'customer' && payload.eventType === 'UPDATE') {
          // Client-side filtering to avoid Supabase filter issues with UPDATEs
          if (payload.new.customer_id !== user.id) return;
          
          const idShort = payload.new.id.split('-')[0].toUpperCase();
          const newStatus = payload.new.status;
          if (newStatus === 'accepted') newMessage = `คนขับรับงานของคุณแล้ว: #${idShort}`;
          else if (newStatus === 'in_transit') newMessage = `กำลังนำส่งพัสดุของคุณ: #${idShort}`;
          else if (newStatus === 'completed') newMessage = `จัดส่งสำเร็จ: #${idShort}`;
        }
        
        if (newMessage) {
          setNotifications(prev => {
            if (prev.length > 0 && prev[0].message === newMessage) return prev;
            
            playNotificationSound();
            return [
              { id: Date.now().toString(), message: newMessage!, time: new Date().toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'}), isRead: false },
              ...prev
            ].slice(0, 10);
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({...n, isRead: true})));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout failed:', error);
      window.location.href = '/login';
    }
  };

  const toggleDropdown = (menu: string) => {
    if (activeDropdown === menu) setActiveDropdown(null);
    else setActiveDropdown(menu);
  };

  return (
    <nav className="w-full bg-brand-primary shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 text-white">
          
          {/* Left side: Logo & Links */}
          <div className="flex items-center gap-4 xl:gap-8">
            <Link href="/" className="flex items-center gap-3 mr-2 group">
              <div className="relative w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-black/10 group-hover:scale-105 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-brand-primary fill-current">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-xl md:text-2xl font-black italic tracking-wider text-white">MOVEMATE</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-2 font-bold text-[15px]">
              {/* Delivery Menu */}
              {profile?.role !== 'driver' && (
                <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-brand-primary-hover hover:shadow-inner transition-all whitespace-nowrap"
                  onClick={() => toggleDropdown('delivery')}
                >
                  {t('nav.customer')} <ChevronDown size={16} className="text-blue-200 group-hover:text-white transition-colors" />
                </div>
                {activeDropdown === 'delivery' && (
                  <div className="absolute top-[50px] left-0 w-64 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                    <Link href="/delivery" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors flex justify-between items-center font-bold">{t('nav.delivery')}</Link>
                    <Link href="/customer" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors">{t('nav.business')}</Link>
                  </div>
                )}
              </div>
              )}

              {/* Ride Menu */}
              {profile?.role !== 'driver' && (
              <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-brand-primary-hover hover:shadow-inner transition-all whitespace-nowrap"
                  onClick={() => toggleDropdown('ride')}
                >
                  {t('nav.ride')} <ChevronDown size={16} className="text-blue-200 group-hover:text-white transition-colors" />
                </div>
                {activeDropdown === 'ride' && (
                  <div className="absolute top-[50px] left-0 w-64 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                    <Link href="/ride" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors flex justify-between items-center font-bold">{t('nav.bookRide')}</Link>
                  </div>
                )}
              </div>
              )}

              {/* Driver Menu */}
              {profile?.role !== 'customer' && (
              <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-brand-primary-hover hover:shadow-inner transition-all whitespace-nowrap"
                  onClick={() => toggleDropdown('driver')}
                >
                  {t('nav.driver')} <ChevronDown size={16} className="text-blue-200 group-hover:text-white transition-colors" />
                </div>
                {activeDropdown === 'driver' && (
                  <div className="absolute top-[50px] left-0 w-64 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                    <Link href="/join-driver" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors flex justify-between items-center font-bold">{t('nav.driverRegister')}</Link>
                    <Link href="/driver" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors">{t('nav.driverLogin')}</Link>
                  </div>
                )}
              </div>
              )}

              <Link href="/rewards" className="px-3 py-2 rounded-lg hover:bg-brand-primary-hover hover:shadow-inner transition-all whitespace-nowrap flex items-center gap-1">{t('nav.rewards')}</Link>
              
              {/* MoveMate Menu */}
              <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-brand-primary-hover hover:shadow-inner transition-all whitespace-nowrap"
                  onClick={() => toggleDropdown('movemate')}
                >
                  {t('nav.movemate')} <ChevronDown size={16} className="text-blue-200 group-hover:text-white transition-colors" />
                </div>
                {activeDropdown === 'movemate' && (
                  <div className="absolute top-[50px] right-0 w-56 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                    <Link href="/about" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors font-bold">{t('nav.about')}</Link>
                    <Link href="/help" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors font-bold border-t border-slate-50">{t('nav.help')}</Link>
                    <Link href="/contact" className="px-5 py-3 hover:bg-blue-50 hover:text-brand-primary transition-colors font-bold border-t border-slate-50">{t('nav.contact')}</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right side: Auth & Language */}
          <div className="flex items-center gap-2 md:gap-4 font-bold text-[14px]">
            
            {/* Notification Bell */}
            {user && (
              <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-brand-primary-hover transition-colors relative"
                  onClick={() => {
                    toggleDropdown('notifications');
                    if (activeDropdown !== 'notifications') markAllAsRead();
                  }}
                >
                  <Bell size={20} className="text-white" />
                  {unreadCount > 0 && (
                    <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-brand-primary animate-pulse"></div>
                  )}
                </div>
                
                {activeDropdown === 'notifications' && (
                  <div className="absolute top-[50px] right-0 w-80 bg-white border border-blue-100 text-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="font-black text-slate-900">การแจ้งเตือน</h3>
                      {unreadCount > 0 && <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-xs rounded-full">{unreadCount} ใหม่</span>}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-sm font-medium">ไม่มีการแจ้งเตือนใหม่</div>
                      ) : (
                        <div className="flex flex-col">
                          {notifications.map(n => (
                            <Link 
                              key={n.id} 
                              href={profile?.role === 'driver' ? '/driver' : '/customer'}
                              onClick={() => { setActiveDropdown(null); }}
                              className={`px-5 py-4 border-b border-slate-50 flex gap-4 hover:bg-slate-100 transition-colors cursor-pointer ${n.isRead ? 'bg-white opacity-70' : 'bg-blue-50/50'}`}
                            >
                              <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Bell size={14} className="text-brand-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-800 leading-tight">{n.message}</p>
                                <p className="text-xs text-slate-400 mt-1 font-medium">{n.time}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Language Switcher */}
            <div className="relative cursor-pointer group dropdown-container">
              <div 
                className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover:bg-brand-primary-hover transition-colors"
                onClick={() => toggleDropdown('language')}
              >
                <Globe size={18} className="text-blue-200" />
                <span>{locale.toUpperCase()}</span>
                <ChevronDown size={14} className="text-blue-200" />
              </div>
              
              {activeDropdown === 'language' && (
                <div className="absolute top-[50px] right-0 w-32 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                  <button 
                    onClick={() => { setLocale('th'); setActiveDropdown(null); }}
                    className={`px-4 py-2 text-left hover:bg-blue-50 transition-colors ${locale === 'th' ? 'text-brand-primary font-black' : ''}`}
                  >
                    TH (ภาษาไทย)
                  </button>
                  <button 
                    onClick={() => { setLocale('en'); setActiveDropdown(null); }}
                    className={`px-4 py-2 text-left hover:bg-blue-50 transition-colors ${locale === 'en' ? 'text-brand-primary font-black' : ''}`}
                  >
                    EN (English)
                  </button>
                </div>
              )}
            </div>
            
            {user ? (
              <div className="relative cursor-pointer group dropdown-container">
                <div 
                  className="flex items-center gap-2 px-2 lg:px-3 py-2 rounded-lg hover:bg-brand-primary-hover transition-colors whitespace-nowrap"
                  onClick={() => toggleDropdown('profile')}
                >
                  <div className="w-8 h-8 bg-brand-primary-hover group-hover:bg-brand-secondary transition-colors rounded-full flex items-center justify-center">
                    <User size={16} />
                  </div>
                  <span className="hidden sm:inline truncate max-w-[150px]">
                    {user.email?.split('@')[0]}
                  </span>
                  <ChevronDown size={16} className="text-blue-200 group-hover:text-white transition-colors" />
                </div>
                
                {activeDropdown === 'profile' && (
                  <div className="absolute top-[50px] right-0 w-56 bg-white border border-blue-100 text-slate-800 rounded-xl shadow-2xl py-2 flex flex-col z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-blue-50 text-xs text-slate-500 truncate">
                      เข้าสู่ระบบด้วยอีเมล
                      <div className="text-slate-800 font-bold text-sm mt-0.5 truncate">{user.email}</div>
                    </div>
                    <div className="py-1">
                      <Link href={profile?.role === 'driver' ? '/driver' : '/customer'} className="px-4 py-2.5 hover:bg-blue-50 hover:text-brand-primary transition-colors flex items-center gap-3">
                        <LayoutDashboard size={16} /> แดชบอร์ด{profile?.role === 'driver' ? 'คนขับ' : 'ลูกค้า'}
                      </Link>
                    </div>
                    <div className="py-1 border-t border-blue-50">
                      <Link href="/admin" className="px-4 py-2.5 hover:bg-blue-50 hover:text-brand-primary transition-colors flex items-center gap-3 font-bold text-brand-primary">
                        <Settings size={16} /> โหมดผู้ดูแลระบบ (Admin)
                      </Link>
                    </div>
                    <div className="py-1 border-t border-blue-50">
                      <button type="button" onClick={handleLogout} className="px-4 py-2.5 hover:bg-red-50 text-red-600 transition-colors flex items-center gap-3 text-left w-full cursor-pointer">
                        <LogOut size={16} /> ออกจากระบบ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-brand-primary-hover transition-colors whitespace-nowrap">
                  <User size={18} className="text-blue-200" />
                  <span className="hidden sm:inline">{t('nav.login')}</span>
                </Link>

                <Link 
                  href="/login?mode=signup" 
                  className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 lg:px-5 py-2 transition-colors font-black rounded-lg shadow-lg shadow-amber-400/20 whitespace-nowrap"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
