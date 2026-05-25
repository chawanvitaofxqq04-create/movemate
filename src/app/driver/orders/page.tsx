"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { MapPin, Truck, Route, PackageOpen, Users, Navigation, Camera, CheckCircle } from "lucide-react";
import TrackingMapWrapper from "@/components/TrackingMapWrapper";
import { getMockCoordinates } from "@/utils/mockLocations";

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
  { id: 'flatbed_truck', label: 'พื้นเรียบ' },
  { id: 'curtain_side_truck', label: 'ตู้ทึบ' },
  { id: 'tanker_truck', label: 'ของเหลว' },
];

export default function DriverOrders() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    checkUserAndFetch();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const channelName = `driver-orders-${user.id}-${Date.now()}`;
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
    
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .eq('driver_id', session.user.id)
      .order('created_at', { ascending: false });

    if (data) setBookings(data);
    setLoading(false);
  };

  const updateJobStatus = async (bookingId: string, newStatus: string) => {
    if (newStatus === 'completed') {
      const confirmUpload = confirm("จำลอง: อัปโหลดหลักฐานการจัดส่ง (Proof of Delivery)?\nกด OK เพื่อยืนยันว่าถ่ายรูปแล้ว");
      if (!confirmUpload) return;
    }

    setProcessingId(bookingId);
    
    const { error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId)
      .eq('driver_id', user.id);
      
    if (error) {
      alert("เกิดข้อผิดพลาด: " + error.message);
    } else {
      checkUserAndFetch(); // re-fetch
    }
    setProcessingId(null);
  };

  const translateVehicleType = (type: string) => {
    const vehicle = VEHICLES.find(v => v.id === type);
    return vehicle ? vehicle.label : type;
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
      'pending': 'รอคนขับรับงาน',
      'accepted': 'รับงานแล้ว',
      'in_transit': 'กำลังเดินทาง',
      'completed': 'เสร็จสิ้น',
      'cancelled': 'ยกเลิก',
    };

    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) return <div className="p-8">กำลังโหลดข้อมูล...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
          <PackageOpen size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">งานของฉัน</h1>
          <p className="text-slate-500">จัดการงานที่คุณรับมาทั้งหมด</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center text-slate-500">
          <PackageOpen size={64} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg">คุณยังไม่ได้รับงานใดๆ</p>
          <p className="text-sm mt-2">กลับไปที่หน้าหลักเพื่อหาและรับงานใหม่</p>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 hover:shadow-lg transition-all">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-sm font-mono text-slate-500 block mb-2">Order #{booking.id.split('-')[0]}</span>
                  {getStatusBadge(booking.status)}
                </div>
                <div className="text-3xl font-black text-brand-primary">
                  ฿{booking.price.toLocaleString()}
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                {/* Timeline */}
                <div className="relative pl-8 space-y-6">
                  <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                  
                  <div className="relative">
                    <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-slate-400 border-[3px] border-white dark:border-slate-900 z-10"></div>
                    <p className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">จุดรับสินค้า</p>
                    <p className="font-medium text-lg">{booking.pickup_address}</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-8 top-1 w-4 h-4 rounded-full bg-brand-primary border-[3px] border-white dark:border-slate-900 shadow-[0_0_0_2px_rgba(37,99,235,0.2)] z-10"></div>
                    <p className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">จุดส่งสินค้า</p>
                    <p className="font-medium text-lg">{booking.dropoff_address}</p>
                  </div>
                </div>
                
                {/* Details & Actions */}
                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                        <Truck className="text-slate-400" size={20} />
                        <span className="font-medium">ประเภทรถ</span>
                      </div>
                      <span className="font-bold">{translateVehicleType(booking.vehicle_type)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                        <Route className="text-slate-400" size={20} />
                        <span className="font-medium">ระยะทาง</span>
                      </div>
                      <span className="font-bold">{booking.distance_km} กม.</span>
                    </div>
                    {booking.extra_services && booking.extra_services.length > 0 && (
                      <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                        <div className="flex items-center gap-3 text-brand-primary">
                          <Users size={20} />
                          <span className="font-medium">บริการเสริม</span>
                        </div>
                        <span className="font-bold text-brand-primary">{booking.extra_services.length} รายการ</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div>
                    {booking.status === 'accepted' && (
                      <button 
                        onClick={() => updateJobStatus(booking.id, 'in_transit')}
                        disabled={processingId === booking.id}
                        className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Navigation size={20} />
                        เริ่มออกเดินทาง
                      </button>
                    )}
                    
                    {booking.status === 'in_transit' && (
                      <button 
                        onClick={() => updateJobStatus(booking.id, 'completed')}
                        disabled={processingId === booking.id}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Camera size={20} />
                        ถ่ายรูปและจัดส่งสำเร็จ
                      </button>
                    )}
                    
                    {booking.status === 'completed' && (
                      <div className="text-center text-emerald-600 bg-emerald-50 py-4 rounded-xl flex items-center justify-center gap-2 font-bold border border-emerald-100">
                        <CheckCircle size={20} />
                        งานนี้เสร็จสมบูรณ์แล้ว
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* GPS Tracking Map */}
              {booking.status === 'in_transit' && (
                <div className="mt-8 h-[350px] w-full rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                  <TrackingMapWrapper 
                    pickup={getMockCoordinates(booking.pickup_address, true)}
                    dropoff={getMockCoordinates(booking.dropoff_address, false)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
