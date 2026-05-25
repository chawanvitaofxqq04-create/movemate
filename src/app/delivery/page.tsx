"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { MapPin, Truck, Plus, PackageOpen, Route, Navigation, FileText, Coffee, Box, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import InteractiveBookingMap from "@/components/InteractiveBookingMap";
import { reverseGeocode, calculateDistanceKm, formatAddressWithCoords, cleanAddress } from "@/utils/addressUtils";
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

const PARCEL_TYPES = [
  { id: 'document', label: 'เอกสาร', icon: FileText },
  { id: 'small_box', label: 'พัสดุขนาดเล็ก', icon: Box },
  { id: 'food', label: 'อาหาร/เครื่องดื่ม', icon: Coffee },
  { id: 'other', label: 'อื่นๆ (ระบุ)', icon: PackageOpen },
];

const VEHICLES = [
  { id: 'motorcycle', label: 'มอเตอร์ไซค์', icon: Zap, desc: 'รวดเร็ว คล่องตัว', basePrice: 40, perKm: 10 },
  { id: 'eco_car', label: 'รถยนต์ 4 ประตู', icon: Navigation, desc: 'กันแดด กันฝน', basePrice: 100, perKm: 12 },
  { id: 'pickup', label: 'รถกระบะ', icon: Truck, desc: 'ของชิ้นใหญ่', basePrice: 250, perKm: 15 },
];

export default function ExpressDeliveryPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Form states
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [parcelType, setParcelType] = useState("document");
  const [customParcel, setCustomParcel] = useState("");
  const [vehicleType, setVehicleType] = useState("motorcycle");
  const [distance, setDistance] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Map states
  const [pickupCoords, setPickupCoords] = useState<[number, number] | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<[number, number] | null>(null);
  const [activeSelection, setActiveSelection] = useState<'pickup' | 'dropoff'>('pickup');
  const [isGeocoding, setIsGeocoding] = useState(false);
  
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
    
    const channelName = `delivery-bookings-${user.id}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        if (payload.eventType === 'UPDATE' && payload.new && (payload.new as any).customer_id === user.id) {
          const newStatus = (payload.new as any).status;
          if (newStatus === 'accepted') {
            showToast('✅ แมสเซนเจอร์รับงานของคุณแล้ว! กำลังเดินทางไปรับพัสดุ', 'success');
          } else if (newStatus === 'in_transit') {
            showToast('🚚 แมสเซนเจอร์กำลังนำส่งพัสดุของคุณ', 'success');
          } else if (newStatus === 'completed') {
            showToast('🎉 จัดส่งสำเร็จเรียบร้อยแล้ว!', 'success');
          }
        }
        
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

  const calculatePrice = () => {
    const vehicle = VEHICLES.find(v => v.id === vehicleType);
    const base = vehicle ? vehicle.basePrice : 40;
    const perKm = vehicle ? vehicle.perKm : 10;
    const distPrice = (Number(distance) || 0) * perKm;
    
    return base + distPrice;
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
          vehicle_type: 'flatbed_truck', // Use default valid DB enum
          distance_km: Number(distance),
          price: finalPrice,
          status: 'pending',
          extra_services: [
            parcelType === 'other' ? `อื่นๆ: ${customParcel || 'ไม่ระบุ'}` : parcelType,
            `C2C_VEHICLE:${vehicleType}`
          ]
        }
      ])
      .select();

    if (error) {
      showToast("Error: " + error.message, 'error');
    } else if (data) {
      showToast("ส่งคำขอสำเร็จ แมสเซนเจอร์กำลังเดินทางไปรับ!", 'success');
      // Reset form
      setPickup("");
      setDropoff("");
      setDistance("");
      setPickupCoords(null);
      setDropoffCoords(null);
      setActiveSelection('pickup');
    }
    setSubmitting(false);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'pending': 'bg-orange-100 text-orange-700',
      'accepted': 'bg-blue-100 text-blue-700',
      'in_transit': 'bg-brand-primary text-white',
      'completed': 'bg-emerald-100 text-emerald-700',
      'cancelled': 'bg-slate-100 text-slate-500',
    };
    const labels: Record<string, string> = {
      'pending': 'กำลังหาคนขับ',
      'accepted': 'กำลังไปรับ',
      'in_transit': 'กำลังจัดส่ง',
      'completed': 'จัดส่งสำเร็จ',
      'cancelled': 'ยกเลิก',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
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

  return (
    <div className="p-4 md:p-8 bg-[#F4F7FF] min-h-screen relative font-sans">
      
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
        
        {/* Left: Express Booking Form */}
        <div className="space-y-6">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">ส่งด่วน ทันใจ 🚀</h1>
            <p className="text-slate-500 mt-2 font-medium">เรียกแมสเซนเจอร์ รับ-ส่งพัสดุใน 30 นาที</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-xl shadow-blue-900/5 border border-white">
            
            {/* 1. Parcel Type */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-slate-700 mb-4">พัสดุของคุณคืออะไร?</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PARCEL_TYPES.map((type) => {
                  const isSelected = parcelType === type.id;
                  const Icon = type.icon;
                  return (
                    <div 
                      key={type.id}
                      onClick={() => setParcelType(type.id)}
                      className={`cursor-pointer rounded-2xl border-2 p-3 text-center transition-all ${
                        isSelected 
                          ? 'border-blue-600 bg-blue-50 text-blue-700' 
                          : 'border-slate-100 bg-white hover:border-blue-200 text-slate-500'
                      }`}
                    >
                      <Icon size={24} className={`mx-auto mb-2 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      <h3 className="font-bold text-xs">{type.label}</h3>
                    </div>
                  );
                })}
              </div>
              
              {/* Custom Parcel Input */}
              {parcelType === 'other' && (
                <div className="mt-3 animate-in fade-in slide-in-from-top-2">
                  <input 
                    type="text" 
                    required 
                    value={customParcel} 
                    onChange={e => setCustomParcel(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                    placeholder="โปรดระบุสิ่งของที่คุณต้องการส่ง..."
                  />
                </div>
              )}
            </div>

            {/* 2. Map & Addresses */}
            <div className="mb-8 space-y-4">
              <div className="flex bg-slate-100 rounded-xl p-1">
                <button 
                  type="button"
                  onClick={() => setActiveSelection('pickup')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeSelection === 'pickup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                >
                  ผู้ส่ง
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveSelection('dropoff')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeSelection === 'dropoff' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                >
                  ผู้รับ
                </button>
              </div>

              <div className="h-[200px] w-full rounded-2xl overflow-hidden relative border border-slate-200">
                <InteractiveBookingMap 
                  pickupCoords={pickupCoords}
                  dropoffCoords={dropoffCoords}
                  activeSelection={activeSelection}
                  onLocationSelect={handleLocationSelect}
                />
              </div>

              <div className="relative pl-8 space-y-4 mt-4">
                <div className="absolute left-3 top-4 bottom-4 w-0.5 bg-slate-200"></div>
                <div className="relative">
                  <div className="absolute -left-[30px] top-3 w-4 h-4 rounded-full border-4 border-white bg-slate-400 shadow-sm"></div>
                  <input 
                    type="text" required value={pickup} onChange={e => setPickup(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                    placeholder="ที่อยู่จุดรับพัสดุ..."
                  />
                </div>
                <div className="relative">
                  <div className="absolute -left-[30px] top-3 w-4 h-4 rounded-full border-4 border-white bg-brand-primary shadow-sm"></div>
                  <input 
                    type="text" required value={dropoff} onChange={e => setDropoff(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                    placeholder="ที่อยู่จุดส่งพัสดุ..."
                  />
                </div>
              </div>
            </div>

            {/* 3. Vehicle */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-slate-700 mb-4">เลือกประเภทรถ</label>
              <div className="space-y-3">
                {VEHICLES.map((vehicle) => {
                  const isSelected = vehicleType === vehicle.id;
                  const Icon = vehicle.icon;
                  return (
                    <div 
                      key={vehicle.id}
                      onClick={() => setVehicleType(vehicle.id)}
                      className={`cursor-pointer flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                        isSelected 
                          ? 'border-brand-primary bg-blue-50/50' 
                          : 'border-slate-100 bg-white hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isSelected ? 'bg-brand-primary text-white shadow-md' : 'bg-slate-100 text-slate-500'}`}>
                        <Icon size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900">{vehicle.label}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{vehicle.desc}</p>
                      </div>
                      <div className="text-right">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ml-auto ${isSelected ? 'border-brand-primary' : 'border-slate-200'}`}>
                          {isSelected && <div className="w-3 h-3 bg-brand-primary rounded-full"></div>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price & Submit */}
            <div className="border-t border-slate-100 pt-6">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <p className="text-sm text-slate-500 font-medium">ระยะทาง {distance || 0} กม.</p>
                  <p className="text-xs text-slate-400 mt-1">ราคาโดยประมาณ</p>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  ฿{calculatePrice().toLocaleString()}
                </div>
              </div>
              <button 
                type="submit" disabled={submitting || !distance}
                className="w-full font-bold text-lg py-4 rounded-xl transition-all shadow-lg shadow-brand-primary/20 disabled:shadow-none disabled:bg-slate-200 disabled:text-slate-400 bg-brand-primary hover:bg-blue-700 text-white flex items-center justify-center gap-2"
              >
                {submitting ? 'กำลังดำเนินการ...' : 'ยืนยันการเรียกแมสเซนเจอร์'} <Navigation size={20} />
              </button>
            </div>
          </form>
        </div>

        {/* Right: Tracking History (Mobile-app style) */}
        <div className="lg:pl-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-emerald-500 text-white p-2 rounded-lg">
              <PackageOpen size={20} />
            </div>
            <h2 className="text-xl font-black text-slate-900">พัสดุของฉัน</h2>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Box size={32} className="text-slate-300" />
              </div>
              <h3 className="font-bold text-slate-700 mb-1">ยังไม่มีรายการส่งพัสดุ</h3>
              <p className="text-sm text-slate-500">เรียกแมสเซนเจอร์ครั้งแรกของคุณเลย!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const isLive = booking.status === 'accepted' || booking.status === 'in_transit';
                return (
                  <div key={booking.id} className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden">
                    {isLive && <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary animate-pulse"></div>}
                    
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">#{booking.id.split('-')[0].toUpperCase()}</span>
                        {getStatusBadge(booking.status)}
                      </div>
                      <div className="font-black text-slate-900 text-lg">฿{booking.price}</div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-500 shrink-0">
                        <PackageOpen size={20} />
                      </div>
                      <div className="flex-1 space-y-3 pt-1">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">จาก</p>
                          <p className="text-sm font-medium text-slate-800 line-clamp-1">{cleanAddress(booking.pickup_address)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">ถึง</p>
                          <p className="text-sm font-medium text-slate-800 line-clamp-1">{cleanAddress(booking.dropoff_address)}</p>
                        </div>
                      </div>
                    </div>

                    {isLive && (
                      <div className="mt-5 p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-brand-primary text-sm font-bold">
                          <Navigation size={16} className="animate-bounce" /> กำลังเดินทาง...
                        </div>
                        <ShieldCheck size={16} className="text-blue-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {toast && (
        <div className={`fixed bottom-6 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl font-bold flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
