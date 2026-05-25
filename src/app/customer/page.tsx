"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { MapPin, Truck, Plus, PackageOpen, CircleDollarSign, Route, Users, RefreshCcw, Camera, X, Navigation, TrendingUp, Clock, CheckCircle2, Download, Receipt } from "lucide-react";
import Link from "next/link";
import InteractiveBookingMap from "@/components/InteractiveBookingMap";
import TrackingMapWrapper from "@/components/TrackingMapWrapper";
import { reverseGeocode, calculateDistanceKm, formatAddressWithCoords, cleanAddress } from "@/utils/addressUtils";
import { getMockCoordinates } from "@/utils/mockLocations";
import { useLanguage } from "@/i18n/LanguageContext";

interface Booking {
  id: string;
  pickup_address: string;
  dropoff_address: string;
  vehicle_type: string;
  distance_km: number;
  price: number;
  status: string;
  extra_services?: string[];
  created_at: string;
}

const VEHICLES = [
  { id: 'flatbed_truck', label: 'พื้นเรียบ', icon: Truck, desc: 'เหมาะกับของชิ้นใหญ่', basePrice: 1500 },
  { id: 'curtain_side_truck', label: 'ตู้ทึบ', icon: Truck, desc: 'กันแดดกันฝนได้ดี', basePrice: 1800 },
  { id: 'tanker_truck', label: 'รถบรรทุกของเหลว', icon: Truck, desc: 'ขนส่งสารเคมี/น้ำ', basePrice: 2500 },
];

const EXTRA_SERVICES = [
  { id: 'helper', label: 'ผู้ช่วยยกของ (+300฿)', icon: Users, price: 300 },
  { id: 'return_trip', label: 'เดินทางไป-กลับ (+500฿)', icon: RefreshCcw, price: 500 },
];

export default function CustomerDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Form states
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [vehicleType, setVehicleType] = useState("flatbed_truck");
  const [distance, setDistance] = useState<number | "">("");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Map states
  const [pickupCoords, setPickupCoords] = useState<[number, number] | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<[number, number] | null>(null);
  const [activeSelection, setActiveSelection] = useState<'pickup' | 'dropoff'>('pickup');
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Modal state for Proof of Delivery
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  
  const { t } = useLanguage();

  const handleLocationSelect = async (lat: number, lng: number) => {
    setIsGeocoding(true);
    const addressName = await reverseGeocode(lat, lng);
    
    if (activeSelection === 'pickup') {
      setPickupCoords([lat, lng]);
      setPickup(addressName);
      setActiveSelection('dropoff'); // Auto switch to dropoff
    } else {
      setDropoffCoords([lat, lng]);
      setDropoff(addressName);
    }
    setIsGeocoding(false);
  };

  // Auto calculate distance
  useEffect(() => {
    if (pickupCoords && dropoffCoords) {
      const dist = calculateDistanceKm(pickupCoords[0], pickupCoords[1], dropoffCoords[0], dropoffCoords[1]);
      setDistance(Math.max(1, dist)); // Minimum 1 km
    } else {
      setDistance("");
    }
  }, [pickupCoords, dropoffCoords]);


  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({message, type});
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    // Unique channel name to prevent reuse errors during hot reload
    const channelName = `customer-bookings-${user.id}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        if (payload.eventType === 'UPDATE' && payload.new && (payload.new as any).customer_id === user.id) {
          const newStatus = (payload.new as any).status;
          if (newStatus === 'accepted') {
            showToast('✅ แมสเซนเจอร์รับงานของคุณแล้ว! กำลังเดินทางไปรับสินค้า', 'success');
          } else if (newStatus === 'in_transit') {
            showToast('🚚 แมสเซนเจอร์กำลังนำส่งสินค้าของคุณ', 'success');
          } else if (newStatus === 'completed') {
            showToast('🎉 จัดส่งสำเร็จเรียบร้อยแล้ว!', 'success');
          }
        }
        // Always fetch to keep data fresh, or we can check if it belongs to user
        if ((payload.new as any)?.customer_id === user.id || (payload.old as any)?.customer_id === user.id || !payload.new) {
           fetchBookings(user.id);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const checkUser = async () => {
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
        role: 'customer', 
        full_name: session.user.email?.split('@')[0] || 'ลูกค้าใหม่',
        phone: '-'
      }]);
    } else if (profile.role !== 'customer') {
      window.location.href = `/${profile.role}`;
      return;
    }

    fetchBookings(session.user.id);
  };

  const fetchBookings = async (userId: string) => {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookings(data);
    }
    setLoading(false);
  };

  // Calculate estimated price based on distance, vehicle base price, and extras
  const calculatePrice = () => {
    const vehicle = VEHICLES.find(v => v.id === vehicleType);
    const base = vehicle ? vehicle.basePrice : 1000;
    const distPrice = (Number(distance) || 0) * 15; // 15 baht per km
    
    const extrasPrice = EXTRA_SERVICES
      .filter(ext => selectedExtras.includes(ext.id))
      .reduce((sum, ext) => sum + ext.price, 0);

    return base + distPrice + extrasPrice;
  };

  const toggleExtraService = (id: string) => {
    setSelectedExtras(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSubmitting(true);
    const finalPrice = calculatePrice();
    
    const { data, error } = await supabase
      .from('bookings')
      .insert([
        { 
          customer_id: user.id,
          pickup_address: pickupCoords ? formatAddressWithCoords(pickupCoords[0], pickupCoords[1], pickup) : pickup,
          dropoff_address: dropoffCoords ? formatAddressWithCoords(dropoffCoords[0], dropoffCoords[1], dropoff) : dropoff,
          vehicle_type: vehicleType,
          distance_km: Number(distance),
          price: finalPrice,
          status: 'pending',
          extra_services: selectedExtras // This requires the DB column!
        }
      ])
      .select();

    if (error) {
      showToast("Error: " + error.message, 'error');
    } else if (data) {
      showToast(t('customer.successTitle'), 'success');
      // Reset form
      setPickup("");
      setDropoff("");
      setVehicleType("flatbed_truck");
      setPickupCoords(null);
      setDropoffCoords(null);
      setActiveSelection('pickup');
    }
    setSubmitting(false);
  };

  const translateVehicleType = (type: string) => {
    const vehicle = VEHICLES.find(v => v.id === type);
    return vehicle ? vehicle.label : type;
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'pending': 'bg-slate-100 text-slate-800 border-slate-300 font-bold',
      'accepted': 'bg-blue-900 text-white border-blue-900 font-bold',
      'in_transit': 'bg-brand-primary text-white border-brand-primary font-bold shadow-sm shadow-brand-primary/30',
      'completed': 'bg-slate-900 text-white border-slate-900 font-bold',
      'cancelled': 'bg-slate-100 text-slate-500 border-slate-200 line-through',
    };
    
    const labels: Record<string, string> = {
      'pending': t('customer.statusPending'),
      'accepted': t('customer.statusAccepted'),
      'in_transit': t('customer.statusTransit'),
      'completed': t('customer.statusCompleted'),
      'cancelled': t('customer.statusCancelled'),
    };

    return (
      <span className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-wider border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  // Calculate Analytics Data
  const completedBookings = bookings.filter(b => b.status === 'completed');
  const activeBookings = bookings.filter(b => ['pending', 'accepted', 'in_transit'].includes(b.status));
  
  const totalSpent = completedBookings.reduce((sum, b) => sum + b.price, 0);
  const totalCompleted = completedBookings.length;
  const totalActive = activeBookings.length;

  const handleDownloadReceipt = (bookingId: string) => {
    // In a real app, this would generate a PDF or fetch it from a server
    showToast(`กำลังดาวน์โหลดใบเสร็จ/ใบกำกับภาษีสำหรับงาน #${bookingId.split('-')[0].toUpperCase()}`, 'success');
  };

  // --- Rendering Helpers for Redesign ---
  const renderTimeline = (status: string) => {
    const steps = [
      { id: 'pending', label: t('customer.stepPending') },
      { id: 'accepted', label: t('customer.stepAccepted') },
      { id: 'in_transit', label: t('customer.stepTransit') },
      { id: 'completed', label: t('customer.stepCompleted') }
    ];
    
    // determine current step index
    let currentIndex = 0;
    if (status === 'accepted') currentIndex = 1;
    if (status === 'in_transit') currentIndex = 2;
    if (status === 'completed') currentIndex = 3;
    if (status === 'cancelled') return <div className="text-red-500 font-bold text-center mt-4">{t('customer.statusCancelled')}</div>;

    return (
      <div className="mt-6 mb-2">
        <div className="relative">
          {/* Background Line */}
          <div className="absolute top-3 left-0 w-full h-1 bg-slate-200 dark:bg-slate-700 -translate-y-1/2 rounded-full z-0"></div>
          {/* Active Line */}
          <div 
            className="absolute top-3 left-0 h-1 bg-brand-primary -translate-y-1/2 rounded-full transition-all duration-500 z-0"
            style={{ width: `${(currentIndex / 3) * 100}%` }}
          ></div>
          
          {/* Steps */}
          <div className="relative flex justify-between z-10">
            {steps.map((step, idx) => {
              const isActive = idx <= currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 z-10 transition-colors ${
                    isActive ? 'border-brand-primary text-brand-primary' : 'border-slate-300 dark:border-slate-600 text-transparent'
                  } ${isCurrent ? 'ring-4 ring-brand-primary/20' : ''}`}>
                    {isActive && <div className="w-2.5 h-2.5 rounded-full bg-brand-primary"></div>}
                  </div>
                  <span className={`text-[10px] sm:text-xs font-bold mt-2 ${isActive ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-8 bg-slate-50 dark:bg-slate-950 min-h-screen relative overflow-hidden">
      
      {/* Background Ornaments */}
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-brand-primary opacity-5 blur-[120px] pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('customer.greeting')} (B2B Portal)</h1>
          <p className="text-slate-500 mt-1">{t('customer.whatToShip')}</p>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center gap-5">
            <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center">
              <CircleDollarSign size={28} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">ยอดรวมค่าใช้จ่าย (เดือนนี้)</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">฿{totalSpent.toLocaleString()}</h3>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center">
              <Clock size={28} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">งานที่กำลังดำเนินการ</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalActive} <span className="text-sm font-medium text-slate-400">รายการ</span></h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center gap-5">
            <div className="w-14 h-14 bg-brand-primary/10 text-brand-primary rounded-2xl flex items-center justify-center">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">จัดส่งสำเร็จแล้ว</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalCompleted} <span className="text-sm font-medium text-slate-400">รายการ</span></h3>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Create Booking Form */}
          <div className="lg:col-span-5">
            <div className="glass-panel bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 shadow-xl sticky top-24 backdrop-blur-xl">
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 0. Map Interface */}
                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-1 mb-6">
                  <div className="flex bg-white dark:bg-slate-900 rounded-xl p-1 shadow-sm mb-3">
                    <button 
                      type="button"
                      onClick={() => setActiveSelection('pickup')}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeSelection === 'pickup' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      {t('customer.pinPickup')}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setActiveSelection('dropoff')}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeSelection === 'dropoff' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      {t('customer.pinDropoff')}
                    </button>
                  </div>
                  
                  <div className="h-[300px] w-full rounded-xl overflow-hidden relative">
                    <InteractiveBookingMap 
                      pickupCoords={pickupCoords}
                      dropoffCoords={dropoffCoords}
                      activeSelection={activeSelection}
                      onLocationSelect={handleLocationSelect}
                    />
                    {isGeocoding && (
                      <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
                        <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-xl animate-bounce">
                          <Navigation size={16} className="animate-spin" /> {t('customer.searching')}
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-center text-slate-500 mt-2 font-medium">
                    {t('customer.mapHint')}
                  </p>
                </div>

                {/* 1. Addresses (Read Only mostly, but can edit) */}
                <div className="space-y-4 relative">
                  <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                  
                  <div className="relative z-20 flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center shrink-0 border-4 border-white dark:border-slate-900">
                      <MapPin className="text-slate-500" size={20} />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">{t('customer.pickupLabel')}</label>
                      <input 
                        type="text" required value={pickup} onChange={e => setPickup(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-brand-primary outline-none transition-all font-medium"
                        placeholder={t('customer.pickupPlaceholder')}
                      />
                    </div>
                  </div>

                  <div className="relative z-10 flex items-start gap-4">
                    <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center shrink-0 border-4 border-white dark:border-slate-900">
                      <MapPin className="text-brand-primary" size={20} />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">{t('customer.dropoffLabel')}</label>
                      <input 
                        type="text" required value={dropoff} onChange={e => setDropoff(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-brand-primary outline-none transition-all font-medium"
                        placeholder={t('customer.dropoffPlaceholder')}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Distance */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">{t('customer.distanceLabel')}</label>
                  <div className="relative">
                    <Route className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="number" required min="1" value={distance} onChange={e => setDistance(Number(e.target.value))}
                      readOnly={!!pickupCoords && !!dropoffCoords} // Readonly if auto-calculated
                      className={`w-full pl-12 pr-4 py-3 border rounded-xl outline-none font-medium ${
                        pickupCoords && dropoffCoords 
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 text-emerald-700 dark:text-emerald-400' 
                          : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-brand-primary'
                      }`}
                      placeholder={t('customer.distancePlaceholder')}
                    />
                    {pickupCoords && dropoffCoords && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">{t('customer.autoCalc')}</span>
                    )}
                  </div>
                </div>

                {/* 3. Vehicle Selection (Cards) */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">{t('customer.vehicleLabel')}</label>
                  <div className="grid grid-cols-3 gap-3">
                    {VEHICLES.map((vehicle) => {
                      const isSelected = vehicleType === vehicle.id;
                      const Icon = vehicle.icon;
                      return (
                        <div 
                          key={vehicle.id}
                          onClick={() => setVehicleType(vehicle.id)}
                          className={`cursor-pointer rounded-2xl border-2 p-3 text-center transition-all shadow-sm ${
                            isSelected 
                              ? 'border-brand-primary bg-brand-primary text-white shadow-brand-primary/20 scale-105' 
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-brand-primary/50 text-slate-600'
                          }`}
                        >
                          <Icon size={32} className={`mx-auto mb-2 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                          <h3 className={`font-bold text-sm ${isSelected ? 'text-white' : ''}`}>{vehicle.label}</h3>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Extra Services */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">{t('customer.extrasLabel')}</label>
                  <div className="space-y-2">
                    {EXTRA_SERVICES.map((extra) => {
                      const isSelected = selectedExtras.includes(extra.id);
                      const Icon = extra.icon;
                      return (
                        <div 
                          key={extra.id}
                          onClick={() => toggleExtraService(extra.id)}
                          className={`cursor-pointer flex items-center justify-between p-3 rounded-xl border-2 transition-all shadow-sm ${
                            isSelected 
                              ? 'border-brand-primary bg-brand-primary text-white shadow-brand-primary/20' 
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 text-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon size={20} className={isSelected ? 'text-white' : 'text-slate-400'} />
                            <span className="font-bold text-sm">{extra.label}</span>
                          </div>
                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            isSelected ? 'bg-white border-white' : 'border-slate-300'
                          }`}>
                            {isSelected && <svg className="w-3 h-3 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Pricing & Submit */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-sm text-slate-500">{t('customer.estPrice')}</p>
                    </div>
                    <div className="text-3xl font-black text-brand-primary">
                      ฿{calculatePrice().toLocaleString()}
                    </div>
                  </div>
                  <button 
                    type="submit" disabled={submitting || !distance}
                    className="w-full font-black text-lg py-4 rounded-xl transition-all shadow-lg disabled:shadow-none disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 disabled:cursor-not-allowed bg-amber-400 hover:bg-amber-500 text-slate-900 shadow-amber-400/30"
                  >
                    {submitting ? t('customer.btnBooking') : t('customer.btnBook')}
                  </button>
                </div>

              </form>
            </div>
          </div>

          {/* Booking History & Tracker */}
          <div className="lg:col-span-7">
            <div className="glass-panel bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 shadow-xl min-h-[600px] backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="bg-gradient-to-br from-brand-primary to-cyan-500 p-2.5 rounded-xl text-white shadow-lg shadow-brand-primary/20">
                  <PackageOpen size={22} />
                </div>
                <h2 className="text-2xl font-black tracking-tight">{t('customer.myDeliveries')}</h2>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                  <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                    <PackageOpen size={40} className="text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="text-lg font-bold text-slate-700 dark:text-slate-300">{t('customer.noDeliveries')}</p>
                  <p className="text-sm mt-2 max-w-xs">{t('customer.noDeliveriesHint')}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-md hover:shadow-xl hover:border-slate-300 transition-all duration-300 relative overflow-hidden">
                      
                      {/* Decorative side accent for active bookings */}
                      {(booking.status === 'accepted' || booking.status === 'in_transit') && (
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand-primary"></div>
                      )}
                      
                      {/* Header row */}
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-mono font-bold text-slate-500">
                            #{booking.id.split('-')[0].toUpperCase()}
                          </span>
                          {getStatusBadge(booking.status)}
                        </div>
                        <div className="text-2xl font-black text-brand-primary">
                          ฿{booking.price.toLocaleString()}
                        </div>
                      </div>

                      {/* Map Placeholder (Only show if active) */}
                      {(booking.status === 'accepted' || booking.status === 'in_transit') && (
                        <div className="w-full h-48 rounded-2xl mb-6 relative overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner z-0">
                          <TrackingMapWrapper 
                            pickup={getMockCoordinates(booking.pickup_address, true)}
                            dropoff={getMockCoordinates(booking.dropoff_address, false)}
                          />
                        </div>
                      )}

                      {/* Addresses */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
                            <div className="w-2.5 h-2.5 rounded-full bg-slate-500"></div>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">จุดรับ</p>
                            <p className="text-sm font-medium line-clamp-2">{cleanAddress(booking.pickup_address)}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0">
                            <div className="w-2.5 h-2.5 rounded-full bg-brand-primary"></div>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">จุดส่ง</p>
                            <p className="text-sm font-medium line-clamp-2">{cleanAddress(booking.dropoff_address)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Details pills */}
                      <div className="flex flex-wrap gap-2 mb-6">
                        <div className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                          <Truck className="text-slate-400" size={14} />
                          {translateVehicleType(booking.vehicle_type)}
                        </div>
                        <div className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                          <Route className="text-slate-400" size={14} />
                          {booking.distance_km} กม.
                        </div>
                        {booking.extra_services && booking.extra_services.length > 0 && (
                          <div className="px-3 py-1.5 bg-brand-primary/5 border border-brand-primary/20 rounded-lg flex items-center gap-2 text-xs font-bold text-brand-primary">
                            <Users size={14} />
                            +{booking.extra_services.length} บริการเสริม
                          </div>
                        )}
                      </div>

                      {/* The new Timeline Tracker! */}
                      {renderTimeline(booking.status)}

                      {/* Proof of Delivery Banner & Receipt */}
                      {booking.status === 'completed' && (
                        <div className="mt-4 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2">
                          {/* Proof of Delivery Banner */}
                          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-white dark:bg-emerald-800 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-emerald-700">
                                <Camera size={24} />
                              </div>
                              <div>
                                <p className="text-sm font-black text-emerald-800 dark:text-emerald-300">{t('customer.successTitle')}</p>
                                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">{t('customer.successDesc')}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => setSelectedProof(booking.id)}
                              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-md transition-colors whitespace-nowrap flex items-center justify-center gap-2"
                            >
                              <Camera size={16} /> {t('customer.btnViewProof')}
                            </button>
                          </div>
                          
                          {/* Invoice / Receipt Button (B2B Feature) */}
                          <button 
                            onClick={() => handleDownloadReceipt(booking.id)}
                            className="w-full p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center gap-3 transition-colors group"
                          >
                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
                              <Receipt size={16} className="text-slate-500 group-hover:text-white" />
                            </div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-brand-primary">ดาวน์โหลดใบเสร็จรับเงิน / ใบกำกับภาษี</span>
                            <Download size={16} className="text-slate-400 group-hover:text-brand-primary ml-auto" />
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </div>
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
                {t('customer.proofTitle')}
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
                  <p className="text-white font-bold text-sm">{t('customer.jobId')}: #{selectedProof.split('-')[0].toUpperCase()}</p>
                  <p className="text-white/80 text-xs mt-1">{t('customer.deliveryTime')}: {new Date().toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})} น.</p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <button 
                onClick={() => setSelectedProof(null)}
                className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                {t('customer.btnClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
