"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Wallet, TrendingUp, Calendar, ArrowUpRight, DollarSign, Download, ArrowDownRight, Clock, PackageCheck } from "lucide-react";

export default function DriverEarnings() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [myJobs, setMyJobs] = useState<any[]>([]);

  useEffect(() => {
    checkUserAndFetch();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const channelName = `driver-earnings-${user.id}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        checkUserAndFetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const checkUserAndFetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      window.location.href = "/login";
      return;
    }
    setUser(session.user);
    
    // Fetch only completed jobs for earnings
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .eq('driver_id', session.user.id)
      .eq('status', 'completed')
      .order('created_at', { ascending: false });

    if (data) setMyJobs(data);
    setLoading(false);
  };

  const totalEarnings = myJobs.reduce((sum, job) => sum + Number(job.price), 0);
  
  const today = new Date().toDateString();
  const todayJobs = myJobs.filter(job => new Date(job.created_at).toDateString() === today);
  const todayEarnings = todayJobs.reduce((sum, job) => sum + Number(job.price), 0);

  if (loading) {
    return <div className="p-8 text-center">กำลังโหลดข้อมูลกระเป๋าเงิน...</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-[#f8fafc] dark:bg-slate-950 min-h-screen font-sans relative">
      
      {/* Premium Background Ornaments */}
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-blue-600 opacity-5 blur-[120px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        
        {/* Page Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl flex items-center justify-center text-blue-600">
            <Wallet size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">รายได้และกระเป๋าเงิน</h1>
            <p className="text-slate-500 font-medium text-sm mt-1">จัดการรายได้และประวัติการทำรายการของคุณ</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
          
          {/* Main Balance Card */}
          <div className="bg-blue-700 rounded-2xl p-5 text-white shadow-xl shadow-blue-700/20 overflow-hidden relative">
            {/* Subtle Background Pattern */}
            <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none mix-blend-overlay"></div>
            <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full blur-[80px] pointer-events-none"></div>
            
            <div className="relative z-10">
              <div>
                <p className="text-blue-200 font-semibold mb-1 uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <DollarSign size={14} /> ยอดเงินคงเหลือที่ถอนได้
                </p>
                <div className="flex items-baseline gap-1.5 mb-5">
                  <span className="text-xl font-bold text-white/70">฿</span>
                  <h2 className="text-3xl font-black tracking-tight">{totalEarnings.toLocaleString()}</h2>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button className="bg-white hover:bg-slate-50 text-blue-700 font-bold py-3 px-6 rounded-xl transition-colors shadow-lg flex items-center gap-2 text-sm">
                  <Download size={18} /> ถอนเงิน
                </button>
                <button className="bg-blue-800/50 hover:bg-blue-800 border border-blue-600 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center gap-2 text-sm">
                  บัญชีธนาคาร
                </button>
              </div>
            </div>
          </div>

          {/* Today's Earnings Summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                  <TrendingUp size={16} />
                </div>
                {todayEarnings > 0 && (
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-full flex items-center gap-1">
                    <ArrowUpRight size={14} /> ทำงานแล้ว
                  </span>
                )}
              </div>
              <h3 className="text-slate-500 text-xs font-medium mb-1">รายได้วันนี้</h3>
              <p className="text-xl font-black text-slate-900 dark:text-white">฿{todayEarnings.toLocaleString()}</p>
            </div>
            
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                <p className="text-xs text-slate-500 mb-1 font-medium">จำนวนงานวันนี้</p>
                <p className="font-bold text-lg text-slate-900 dark:text-white">{todayJobs.length} งาน</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                <p className="text-xs text-slate-500 mb-1 font-medium">งานที่สำเร็จรวม</p>
                <p className="font-bold text-lg text-slate-900 dark:text-white">{myJobs.length} งาน</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm mt-6">
          <div className="p-6 md:px-8 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="text-slate-400" size={24} />
              <h3 className="font-bold text-xl text-slate-900 dark:text-white">ประวัติการทำรายการ</h3>
            </div>
            <div className="flex gap-2">
              <select className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-2 text-sm font-medium outline-none">
                <option>ทั้งหมด</option>
                <option>รายรับ</option>
                <option>ถอนเงิน</option>
              </select>
            </div>
          </div>
          
          {myJobs.length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center">
               <PackageCheck size={48} className="text-slate-300 mb-4 opacity-50" />
               <p className="text-lg font-medium text-slate-600 dark:text-slate-400">ยังไม่มีประวัติรายได้</p>
               <p className="text-sm">เมื่อคุณจัดส่งสินค้าสำเร็จ รายได้จะแสดงที่นี่</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myJobs.map((job) => (
                <div key={job.id} className="p-6 md:px-8 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-blue-50 text-blue-600">
                      <ArrowDownRight size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-base md:text-lg mb-1">
                        รายได้จากงานขนส่ง (Order #{job.id.split('-')[0].toUpperCase()})
                      </p>
                      <p className="text-sm text-slate-500 font-medium flex items-center gap-1.5">
                        <Calendar size={14} /> {new Date(job.created_at).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-xl font-black text-blue-600">
                    +฿{Number(job.price).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
