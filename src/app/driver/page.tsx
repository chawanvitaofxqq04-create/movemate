"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { MapPin, Truck, Route, CircleDollarSign, CheckCircle, Navigation, PackageCheck, AlertCircle, Camera, X, Map as MapIcon } from "lucide-react";
import TrackingMapWrapper from "@/components/TrackingMapWrapper";
import { getMockCoordinates } from "@/utils/mockLocations";
import { cleanAddress } from "@/utils/addressUtils";
import { useLanguage } from "@/i18n/LanguageContext";

interface Booking {
  id: string;
  customer_id: string;
  driver_id: string | null;
  pickup_address: string;
  dropoff_address: string;
  vehicle_type: string;
  distance_km: number;
  price: number;
  status: string;
  extra_services?: string[];
  created_at: string;
}

export default function DriverDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  const [availableJobs, setAvailableJobs] = useState<Booking[]>([]);
  const [myJobs, setMyJobs] = useState<Booking[]>([]);
  
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  const [showMapForJob, setShowMapForJob] = useState<Booking | null>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const { t } = useLanguage();

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({message, type});
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    checkUserAndFetch();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    // Unique channel name to prevent reuse errors during hot reload
    const channelName = `driver-bookings-${user.id}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        if (payload.eventType === 'INSERT') {
          showToast('มีงานใหม่เข้ามา! ตรวจสอบที่เรดาร์ได้เลยครับ', 'success');
        }
        fetchData(user.id);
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
    
    // Auto-sync profile for Demo purposes
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
    if (!profile) {
      await supabase.from('profiles').insert([{ 
        id: session.user.id, 
        role: 'driver', 
        full_name: session.user.email?.split('@')[0] || 'คนขับใหม่',
        phone: '-'
      }]);
    } else if (profile.role !== 'driver') {
      window.location.href = `/${profile.role}`;
      return;
    }

    fetchData(session.user.id, true);
  };

  const fetchData = async (userId: string, isInitial = false) => {
    if (isInitial) setLoading(true);
    
    const { data: pendingData } = await supabase
      .from('bookings')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
      
    if (pendingData) setAvailableJobs(pendingData);

    const { data: myData } = await supabase
      .from('bookings')
      .select('*')
      .eq('driver_id', userId)
      .order('created_at', { ascending: false });
      
    if (myData) setMyJobs(myData);
    
    setLoading(false);
  };

  const acceptJob = async (bookingId: string) => {
    if (!user) return;
    setProcessingId(bookingId);
    
    const { data, error } = await supabase
      .from('bookings')
      .update({ 
        status: 'accepted',
        driver_id: user.id 
      })
      .eq('id', bookingId)
      .eq('status', 'pending')
      .select();
      
    if (error) {
      showToast("Error: " + error.message, 'error');
    } else if (data && data.length === 0) {
      showToast("Job was taken by someone else!", 'error');
      fetchData(user.id); // Refresh to remove the job from list
    } else {
      showToast("Job accepted!", 'success');
      fetchData(user.id);
    }
    setProcessingId(null);
  };

  const updateJobStatus = async (bookingId: string, newStatus: string) => {
    if (newStatus === 'completed') {
      const confirmUpload = confirm("Upload Proof of Delivery? OK to confirm.");
      if (!confirmUpload) return;
    }

    setProcessingId(bookingId);
    
    const { error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId)
      .eq('driver_id', user.id);
      
    if (error) {
      showToast("Error: " + error.message, 'error');
    } else {
      showToast("Job status updated", 'success');
      fetchData(user?.id);
    }
    setProcessingId(null);
  };

  const translateVehicleType = (type: string) => {
    // We could move these to translations as well if we wanted
    const types: Record<string, string> = {
      'flatbed_truck': 'พื้นเรียบ',
      'curtain_side_truck': 'ตู้ทึบ',
      'tanker_truck': 'ของเหลว',
      'rail_freight': 'ทางรถไฟ',
      'bulk_carrier': 'เทกอง'
    };
    return types[type] || type;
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
      'pending': t('driver.statusPending'),
      'accepted': t('driver.statusAccepted'),
      'in_transit': t('driver.statusTransit'),
      'completed': t('driver.statusCompleted'),
      'cancelled': t('driver.statusCancelled'),
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  // Calculate total earnings today
  const calculateEarnings = () => {
    return myJobs
      .filter(job => job.status === 'completed')
      .reduce((sum, job) => sum + Number(job.price), 0);
  };

  if (loading) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-[#f8fafc] dark:bg-slate-950 min-h-screen relative overflow-hidden font-sans">
      
      {/* Premium Background Ornaments */}
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-600 opacity-5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-400 opacity-5 blur-[150px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Earnings Dashboard Widget (Professional) */}
        <div className="bg-blue-700 rounded-3xl p-8 md:p-10 text-white shadow-xl shadow-blue-700/20 overflow-hidden relative">
          {/* Subtle Background Pattern */}
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none mix-blend-overlay"></div>
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 uppercase tracking-wider">
                <CircleDollarSign size={18} />
                <span>{t('driver.summaryTitle')}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white/70">฿</span>
                <h2 className="text-5xl font-black tracking-tight">{calculateEarnings().toLocaleString()}</h2>
              </div>
            </div>
            
            <div className="flex gap-4 md:gap-6">
              <div className="bg-blue-800/50 border border-blue-600 rounded-2xl p-5 md:min-w-[140px]">
                <p className="text-blue-200 text-sm font-medium mb-2">{t('driver.completedJobs')}</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle size={16} />
                  </div>
                  <span className="text-2xl font-bold">{myJobs.filter(j => j.status === 'completed').length}</span>
                </div>
              </div>
              <div className="bg-blue-800/50 border border-blue-600 rounded-2xl p-5 md:min-w-[140px]">
                <p className="text-blue-200 text-sm font-medium mb-2">{t('driver.activeJobs')}</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/30 flex items-center justify-center text-blue-300">
                    <Truck size={16} />
                  </div>
                  <span className="text-2xl font-bold">{myJobs.filter(j => j.status === 'accepted' || j.status === 'in_transit').length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 mt-8">
          
          {/* Live Job Board (Available Jobs) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                <div className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-50"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-600 border-2 border-white"></span>
                </div>
                {t('driver.radarTitle')}
              </h2>
              <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('driver.foundJobs').replace('{count}', availableJobs.length.toString())}
              </span>
            </div>

            {availableJobs.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm h-[320px] flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                  <Navigation size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-2">{t('driver.noJobs')}</h3>
                <p className="text-slate-500 text-sm">{t('driver.noJobsHint')}</p>
              </div>
            ) : (
              <div className="space-y-5">
                {availableJobs.map((job) => (
                  <div key={job.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
                    <div className="flex justify-between items-start mb-8">
                      <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
                        <Truck size={14} /> {translateVehicleType(job.vehicle_type)}
                      </div>
                      <div className="text-3xl font-black text-slate-900 dark:text-white">
                        ฿{job.price.toLocaleString()}
                      </div>
                    </div>
                    
                    {/* Timeline */}
                    <div className="relative pl-8 space-y-6 mb-8">
                      <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>
                      <div className="relative">
                        <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-slate-400 border-[3px] border-white dark:border-slate-900 z-10"></div>
                        <p className="text-[10px] font-bold text-slate-400 mb-0.5 tracking-wider uppercase">Pickup</p>
                        <p className="font-semibold text-base text-slate-800 dark:text-slate-200 line-clamp-1">{cleanAddress(job.pickup_address)}</p>
                      </div>
                      <div className="relative">
                        <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-blue-600 border-[3px] border-white dark:border-slate-900 shadow-[0_0_0_2px_rgba(37,99,235,0.2)] z-10"></div>
                        <p className="text-[10px] font-bold text-blue-600 mb-0.5 tracking-wider uppercase">Dropoff</p>
                        <p className="font-semibold text-base text-slate-800 dark:text-slate-200 line-clamp-1">{cleanAddress(job.dropoff_address)}</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => acceptJob(job.id)}
                      disabled={processingId === job.id}
                      className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-400/30 group-hover:shadow-amber-400/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingId === job.id ? t('driver.btnAccepting') : t('driver.btnAccept')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Active Jobs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                <PackageCheck className="text-blue-600" size={28} />
                {t('driver.myJobsTitle')}
              </h2>
            </div>

            {myJobs.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center text-slate-500 flex flex-col items-center shadow-sm">
                <PackageCheck size={56} className="text-slate-300 mb-4" />
                <p className="text-lg font-bold text-slate-600 dark:text-slate-400 mb-1">{t('driver.noMyJobs')}</p>
                <p className="text-sm">{t('driver.noMyJobsHint')}</p>
              </div>
            ) : (
              <div className="space-y-6">
                {myJobs.map((job) => (
                  <div key={job.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden">
                    {/* Active Indicator Line */}
                    {(job.status === 'accepted' || job.status === 'in_transit') && (
                      <div className="absolute left-0 top-0 bottom-0 w-2 bg-blue-600"></div>
                    )}
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                          #{job.id.split('-')[0].toUpperCase()}
                        </span>
                        {getStatusBadge(job.status)}
                      </div>
                      <div className="font-black text-3xl text-slate-900 dark:text-white">
                        ฿{job.price.toLocaleString()}
                      </div>
                    </div>
                    
                    {/* Compact Timeline */}
                    <div className="relative pl-8 space-y-6 mb-8">
                      <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>
                      <div className="relative">
                        <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-slate-400 border-[3px] border-white dark:border-slate-900 z-10"></div>
                        <p className="text-[11px] font-bold text-slate-400 mb-0.5 uppercase tracking-wider">Pickup</p>
                        <p className="font-semibold text-lg text-slate-800 dark:text-slate-200">{cleanAddress(job.pickup_address)}</p>
                      </div>
                      <div className="relative">
                        <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-blue-600 border-[3px] border-white dark:border-slate-900 shadow-[0_0_0_2px_rgba(37,99,235,0.2)] z-10"></div>
                        <p className="text-[11px] font-bold text-blue-600 mb-0.5 uppercase tracking-wider">Dropoff</p>
                        <p className="font-semibold text-lg text-slate-800 dark:text-slate-200">{cleanAddress(job.dropoff_address)}</p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      
                      {job.status === 'in_transit' && (
                        <button 
                          onClick={() => setShowMapForJob(job)}
                          className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 font-bold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 border border-blue-200 dark:border-blue-800"
                        >
                          <MapIcon size={20} />
                          {t('driver.btnNav')}
                        </button>
                      )}

                      {job.status === 'accepted' && (
                        <button 
                          onClick={() => updateJobStatus(job.id, 'in_transit')}
                          disabled={processingId === job.id}
                          className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 hover:opacity-90 shadow-lg"
                        >
                          <Navigation size={20} />
                          {t('driver.btnStart')}
                        </button>
                      )}
                      
                      {job.status === 'in_transit' && (
                        <button 
                          onClick={() => updateJobStatus(job.id, 'completed')}
                          disabled={processingId === job.id}
                          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30"
                        >
                          <Camera size={20} />
                          {t('driver.btnFinish')}
                        </button>
                      )}
                      
                      {job.status === 'completed' && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                          <div className="flex items-center gap-2">
                            <CheckCircle size={20} />
                            {t('driver.jobDone')}
                          </div>
                          <button 
                            onClick={() => setSelectedProof(job.id)}
                            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                          >
                            <Camera size={16} /> View Photo
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {toast && (
        <div className={`fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100] px-6 py-4 rounded-xl shadow-2xl font-bold flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.message}
        </div>
      )}

      {/* Proof of Delivery Modal */}
      {selectedProof && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Camera size={20} className="text-emerald-500" />
                {t('driver.proofTitle')}
              </h3>
              <button 
                onClick={() => setSelectedProof(null)}
                className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 bg-slate-100 dark:bg-slate-950">
              {/* Mock Image using a professional Unsplash delivery photo */}
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800">
                <img 
                  src="https://images.unsplash.com/photo-1615460549969-36fa19521a4f?q=80&w=800&auto=format&fit=crop" 
                  alt="Proof of Delivery"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-white font-bold text-sm">#{selectedProof.split('-')[0].toUpperCase()}</p>
                  <p className="text-white/80 text-xs mt-1">{new Date().toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <button 
                onClick={() => setSelectedProof(null)}
                className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Map Modal */}
      {showMapForJob && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-4xl h-[80vh] rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <MapIcon size={20} className="text-blue-600" />
                {t('driver.mapTitle')}: #{showMapForJob.id.split('-')[0].toUpperCase()}
              </h3>
              <button 
                onClick={() => setShowMapForJob(null)}
                className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-2 md:p-4">
              <TrackingMapWrapper 
                pickup={getMockCoordinates(showMapForJob.pickup_address, true)}
                dropoff={getMockCoordinates(showMapForJob.dropoff_address, false)}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
