"use client";

import { useEffect, useState } from "react";
import { Search, Filter, Shield, UserX, UserCheck, MoreVertical } from "lucide-react";
import { supabase } from "@/utils/supabase/client";
import { fetchAllProfiles, fetchAllBookings } from "../actions";

export default function AdminUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    checkCurrentUser();
    fetchUsersAndStats();

    // Listen for booking changes to update job counts in real-time
    const channelName = `admin-users-stats-${Date.now()}`;
    const statsChannel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        fetchUsersAndStats();
      })
      .subscribe();

    // Listen for Online Presence from TopNavbar via DOM events
    const handlePresenceSync = (e: Event) => {
      const customEvent = e as CustomEvent;
      setOnlineUserIds(new Set(customEvent.detail));
    };

    window.addEventListener('presenceSync', handlePresenceSync);

    // Initial check in case it already synced
    const existingChannel = supabase.getChannels().find(c => c.topic === 'realtime:online-users');
    if (existingChannel) {
      setOnlineUserIds(new Set(Object.keys(existingChannel.presenceState())));
    }

    return () => {
      supabase.removeChannel(statsChannel);
      window.removeEventListener('presenceSync', handlePresenceSync);
    };
  }, []);

  const checkCurrentUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setCurrentUserId(session.user.id);
    }
  };

  const fetchUsersAndStats = async () => {
    // 1. Fetch profiles via Server Action (bypasses RLS)
    const { data: profiles, error: profileError } = await fetchAllProfiles();

    // 2. Fetch bookings via Server Action (bypasses RLS)
    const { data: bookings, error: bookingError } = await fetchAllBookings();

    if (profileError || bookingError) {
      setErrorMsg("เกิดข้อผิดพลาดในการโหลดข้อมูล: " + (profileError || bookingError));
      setLoading(false);
      return;
    }

    if (profiles) {
      // Calculate jobs per user from existing profiles
      const enrichedUsers = profiles.map(profile => {
        let jobsCount = 0;
        if (bookings) {
          if (profile.role === 'customer') {
            jobsCount = bookings.filter(b => b.customer_id === profile.id).length;
          } else if (profile.role === 'driver') {
            jobsCount = bookings.filter(b => b.driver_id === profile.id).length;
          }
        }
        return {
          ...profile,
          jobs: jobsCount,
          status: 'active'
        };
      });

      // Automatically include any users who have bookings but aren't in the profiles table
      if (bookings) {
        const profileIds = new Set(profiles.map(p => p.id));
        const missingCustomerIds = new Set(bookings.map(b => b.customer_id).filter(id => id && !profileIds.has(id)));
        const missingDriverIds = new Set(bookings.map(b => b.driver_id).filter(id => id && !profileIds.has(id)));

        missingCustomerIds.forEach(id => {
          enrichedUsers.push({
            id,
            role: 'customer',
            full_name: 'ผู้ใช้งาน (บัญชีใหม่)',
            phone: '-',
            status: 'active',
            jobs: bookings.filter(b => b.customer_id === id).length
          });
        });

        missingDriverIds.forEach(id => {
          enrichedUsers.push({
            id,
            role: 'driver',
            full_name: 'คนขับ (บัญชีใหม่)',
            phone: '-',
            status: 'active',
            jobs: bookings.filter(b => b.driver_id === id).length
          });
        });
      }

      // Sort by jobs (highest first) to easily see the active ones
      enrichedUsers.sort((a, b) => b.jobs - a.jobs);

      setUsers(enrichedUsers);
    }
    setLoading(false);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-bold">Admin</span>;
      case 'customer': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">Customer</span>;
      case 'driver': return <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs font-bold">Driver</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-bold">{role}</span>;
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesFilter = filter === "all" || user.role === filter;
    const nameMatch = user.full_name ? user.full_name.toLowerCase().includes(search.toLowerCase()) : false;
    const phoneMatch = user.phone ? user.phone.includes(search) : false;
    return matchesFilter && (nameMatch || phoneMatch || search === "");
  });

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">กำลังโหลดข้อมูลผู้ใช้งาน...</div>;

  if (errorMsg) return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-6">
      <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
        <UserX size={48} className="mb-4 opacity-50" />
        <h2 className="text-xl font-bold mb-2">ระบบมีปัญหา</h2>
        <p>{errorMsg}</p>
        <button onClick={() => window.location.reload()} className="mt-6 px-6 py-2 bg-white text-red-600 rounded-xl font-bold shadow-sm border border-red-100 hover:bg-red-50">ลองใหม่อีกครั้ง</button>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">จัดการผู้ใช้งาน</h1>
          <p className="text-slate-500 mt-1 font-medium">ดูและจัดการข้อมูลผู้ใช้งานจากฐานข้อมูลจริง</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อ หรือเบอร์โทรศัพท์..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-700 dark:text-slate-200"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Filter className="text-slate-400" size={18} />
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl px-4 py-2.5 font-medium focus:outline-none focus:border-blue-500"
          >
            <option value="all">ทุกบทบาท (Roles)</option>
            <option value="customer">ลูกค้า (Customer)</option>
            <option value="driver">คนขับ (Driver)</option>
            <option value="admin">ผู้ดูแลระบบ (Admin)</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-sm border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 font-medium">ชื่อ / ข้อมูลติดต่อ</th>
                <th className="px-6 py-4 font-medium">บทบาท</th>
                <th className="px-6 py-4 font-medium">สถานะออนไลน์</th>
                <th className="px-6 py-4 font-medium">สถิติงาน</th>
                <th className="px-6 py-4 font-medium text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((user) => (
                <tr key={user.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${user.id === currentUserId ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {user.full_name || "ไม่มีชื่อ"}
                      {user.id === currentUserId && (
                        <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full">คุณ (บัญชีที่ใช้ปัจจุบัน)</span>
                      )}
                    </div>
                    <div className="text-sm text-slate-500">{user.phone || "ไม่มีเบอร์โทร"}</div>
                    <div className="text-xs text-slate-400 mt-1 font-mono" title={user.id}>{user.id.substring(0,8)}...</div>
                  </td>
                  <td className="px-6 py-4">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="px-6 py-4">
                    {onlineUserIds.has(user.id) ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-bold">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div> ออนไลน์
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-400 text-sm font-bold">
                        <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></div> ออฟไลน์
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {user.role === 'admin' ? '-' : `${user.jobs} งาน`}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 rounded-lg transition-colors">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
