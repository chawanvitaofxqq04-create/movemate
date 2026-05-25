"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Package, Truck, Users, CircleDollarSign, ArrowRight, BarChart3, AlertTriangle, TrendingUp, PackageOpen, DollarSign, Clock, CheckCircle, AlertCircle, ArrowUpRight } from "lucide-react";
import { cleanAddress } from "@/utils/addressUtils";
import { fetchAllBookings } from "./actions";
import { useLanguage } from "@/i18n/LanguageContext";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeJobs: 0,
    totalJobs: 0,
    completedJobs: 0
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'bookings' | 'drivers'>('bookings');
  
  const { t } = useLanguage();

  useEffect(() => {
    fetchAdminData();

    // Listen to all booking changes for the admin
    const channelName = `admin-dashboard-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        fetchAdminData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAdminData = async () => {
    // Fetch all bookings via Server Action (bypasses RLS)
    const { data: bookings, error: bookingsError } = await fetchAllBookings();
    const { data: profiles, error: profilesError } = await fetchAllProfiles();

    if (bookingsError || profilesError) {
      setErrorMsg(t('admin.errorTitle') + ": " + (bookingsError || profilesError));
      setLoading(false);
      return;
    }

    if (bookings) {
      let revenue = 0;
      let active = 0;
      let completed = 0;

      bookings.forEach(b => {
        if (b.status === 'completed') {
          revenue += Number(b.price || 0);
          completed++;
        }
        if (b.status !== 'completed' && b.status !== 'cancelled') {
          active++;
        }
      });

      setStats({
        totalRevenue: revenue,
        activeJobs: active,
        totalJobs: bookings.length,
        completedJobs: completed
      });

      setRecentBookings(bookings.slice(0, 10)); // Get top 10 recent
    }

    if (profiles) {
      setDrivers(profiles.filter((p: any) => p.role === 'driver'));
    }

    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'pending': 'bg-amber-100 text-amber-800 border-amber-200',
      'accepted': 'bg-blue-100 text-blue-800 border-blue-200',
      'in_transit': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'completed': 'bg-emerald-100 text-emerald-800 border-emerald-200',
      'cancelled': 'bg-red-100 text-red-800 border-red-200',
    };
    
    const labels: Record<string, string> = {
      'pending': t('admin.statusPending'),
      'accepted': t('admin.statusAccepted'),
      'in_transit': t('admin.statusTransit'),
      'completed': t('admin.statusCompleted'),
      'cancelled': t('admin.statusCancelled'),
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium animate-pulse">{t('admin.loading')}</div>;

  if (errorMsg) return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
        <AlertCircle size={48} className="mb-4 opacity-50" />
        <h2 className="text-xl font-bold mb-2">{t('admin.errorTitle')}</h2>
        <p>{errorMsg}</p>
        <button onClick={() => window.location.reload()} className="mt-6 px-6 py-2 bg-white text-red-600 rounded-xl font-bold shadow-sm border border-red-100 hover:bg-red-50">{t('admin.btnRetry')}</button>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{t('admin.overviewTitle')}</h1>
        <p className="text-slate-500 mt-1 font-medium">{t('admin.overviewDesc')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Revenue */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full flex items-start justify-end p-4">
             <DollarSign className="text-emerald-500" size={24} />
          </div>
          <p className="text-slate-500 font-medium text-sm mb-1">{t('admin.statRevenue')}</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">฿{stats.totalRevenue.toLocaleString()}</h2>
          </div>
          <div className="mt-4 flex items-center gap-1 text-emerald-600 text-xs font-bold bg-emerald-50 w-fit px-2 py-1 rounded-full">
            <TrendingUp size={12} /> {t('admin.statRevenueGrowth')}
          </div>
        </div>

        {/* Active Jobs */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/10 rounded-bl-full flex items-start justify-end p-4">
             <Clock className="text-blue-500" size={24} />
          </div>
          <p className="text-slate-500 font-medium text-sm mb-1">{t('admin.statActive')}</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">{stats.activeJobs}</h2>
            <span className="text-slate-400 font-medium">{t('admin.statActiveUnit')}</span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-blue-600 text-xs font-bold bg-blue-50 w-fit px-2 py-1 rounded-full">
            <AlertCircle size={12} /> {t('admin.statActiveHint')}
          </div>
        </div>

        {/* Completed Jobs */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full flex items-start justify-end p-4">
             <CheckCircle className="text-indigo-500" size={24} />
          </div>
          <p className="text-slate-500 font-medium text-sm mb-1">{t('admin.statCompleted')}</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">{stats.completedJobs}</h2>
            <span className="text-slate-400 font-medium">{t('admin.statCompletedUnit')}</span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-slate-500 text-xs font-medium">
            {t('admin.statCompletedTotal').replace('{total}', stats.totalJobs.toString())}
          </div>
        </div>

        {/* Users (Mock stat for now) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-purple-500/10 rounded-bl-full flex items-start justify-end p-4">
             <Users className="text-purple-500" size={24} />
          </div>
          <p className="text-slate-500 font-medium text-sm mb-1">{t('admin.statUsers')}</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">42</h2>
            <span className="text-slate-400 font-medium">{t('admin.statUsersUnit')}</span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-purple-600 text-xs font-bold bg-purple-50 w-fit px-2 py-1 rounded-full">
             {t('admin.statUsersHint')}
          </div>
        </div>

      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800">
        <button 
          onClick={() => setActiveTab('bookings')}
          className={`pb-4 px-2 font-bold text-lg transition-colors border-b-4 ${activeTab === 'bookings' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          รายการขนส่งล่าสุด
        </button>
        <button 
          onClick={() => setActiveTab('drivers')}
          className={`pb-4 px-2 font-bold text-lg transition-colors border-b-4 ${activeTab === 'drivers' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          จัดการคนขับ (Driver Management)
        </button>
      </div>

      {/* Table Section */}
      {activeTab === 'bookings' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden animate-in fade-in">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PackageOpen className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('admin.tableTitle')}</h2>
          </div>
          <button className="text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-xl flex items-center gap-1 transition-colors">
            {t('admin.btnViewAll')} <ArrowUpRight size={16} />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-sm border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 font-medium">{t('admin.colId')}</th>
                <th className="px-6 py-4 font-medium">{t('admin.colDate')}</th>
                <th className="px-6 py-4 font-medium">{t('admin.colRoute')}</th>
                <th className="px-6 py-4 font-medium">{t('admin.colVehicle')}</th>
                <th className="px-6 py-4 font-medium">{t('admin.colPrice')}</th>
                <th className="px-6 py-4 font-medium">{t('admin.colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">{t('admin.noData')}</td>
                </tr>
              ) : (
                recentBookings.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-mono font-medium text-blue-600">#{job.id.split('-')[0].toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(job.created_at).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs truncate text-slate-900 dark:text-slate-300 font-medium" title={job.pickup_address}>
                        <span className="text-slate-400 text-xs uppercase mr-1">{t('admin.routeFrom')}</span>{job.pickup_address}
                      </div>
                      <div className="max-w-xs truncate text-slate-900 dark:text-slate-300 font-medium mt-1" title={job.dropoff_address}>
                         <span className="text-slate-400 text-xs uppercase mr-1">{t('admin.routeTo')}</span>{job.dropoff_address}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md font-medium text-xs">
                        {job.vehicle_type || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      ฿{Number(job.price || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(job.status)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden animate-in fade-in">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="text-purple-600" size={24} />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">รายชื่อคนขับทั้งหมด ({drivers.length})</h2>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-sm border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4 font-medium">ชื่อ-นามสกุล</th>
                  <th className="px-6 py-4 font-medium">เบอร์โทรศัพท์</th>
                  <th className="px-6 py-4 font-medium">วันที่สมัคร</th>
                  <th className="px-6 py-4 font-medium">สถานะ</th>
                  <th className="px-6 py-4 font-medium text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {drivers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">ไม่มีข้อมูลคนขับ</td>
                  </tr>
                ) : (
                  drivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        {driver.full_name || 'ไม่ได้ระบุ'}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {driver.phone || 'ไม่ได้ระบุ'}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(driver.created_at || Date.now()).toLocaleDateString('th-TH')}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border-emerald-200 rounded-full text-xs font-bold border">
                          อนุมัติแล้ว
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors">
                          ระงับบัญชี
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
