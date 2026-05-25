"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Search, Filter, Trash2, Edit, Eye, ShieldAlert, X, MapPin, Navigation } from "lucide-react";
import { cleanAddress } from "@/utils/addressUtils";
import TrackingMapWrapper from "@/components/TrackingMapWrapper";
import { getMockCoordinates } from "@/utils/mockLocations";
import { fetchAllBookings } from "../actions";

export default function AdminBookings() {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();

    const channelName = `admin-bookings-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        fetchBookings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchBookings = async () => {
    // Fetch bookings via Server Action (bypasses RLS)
    const { data, error } = await fetchAllBookings();

    if (error) {
      setErrorMsg("เกิดข้อผิดพลาดในการโหลดข้อมูลงานขนส่ง: " + error);
    } else if (data) {
      setBookings(data);
    }
    setLoading(false);
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบงานขนส่งนี้? (การลบจะทำให้ข้อมูลหายไปถาวร)")) return;
    
    await supabase.from('bookings').delete().eq('id', id);
    fetchBookings();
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
      'pending': 'รอคนขับ',
      'accepted': 'รับงานแล้ว',
      'in_transit': 'กำลังส่ง',
      'completed': 'สำเร็จ',
      'cancelled': 'ยกเลิก',
    };

    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredBookings = bookings.filter(job => {
    const matchesFilter = filter === "all" || job.status === filter;
    const matchesSearch = job.id.toLowerCase().includes(search.toLowerCase()) || 
                          cleanAddress(job.pickup_address).toLowerCase().includes(search.toLowerCase()) ||
                          cleanAddress(job.dropoff_address).toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">กำลังโหลดข้อมูลงานขนส่ง...</div>;

  if (errorMsg) return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-6">
      <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
        <ShieldAlert size={48} className="mb-4 opacity-50" />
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
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">จัดการงานขนส่ง</h1>
          <p className="text-slate-500 mt-1 font-medium">ดูและจัดการรายการขนส่งทั้งหมดในระบบ</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-xl font-bold text-sm transition-colors flex items-center gap-2">
            <ShieldAlert size={16} /> ลบงานที่ค้าง (Demo)
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="ค้นหารหัสงาน หรือที่อยู่..." 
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
            <option value="all">ทุกสถานะ</option>
            <option value="pending">รอคนขับ (Pending)</option>
            <option value="accepted">รับงานแล้ว (Accepted)</option>
            <option value="in_transit">กำลังส่ง (In Transit)</option>
            <option value="completed">สำเร็จ (Completed)</option>
            <option value="cancelled">ยกเลิก (Cancelled)</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-sm border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 font-medium w-32">รหัสงาน</th>
                <th className="px-6 py-4 font-medium">รายละเอียดเส้นทาง</th>
                <th className="px-6 py-4 font-medium">ค่าบริการ</th>
                <th className="px-6 py-4 font-medium">สถานะ</th>
                <th className="px-6 py-4 font-medium text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <Search size={48} className="text-slate-300 mb-4 opacity-50" />
                      <p className="text-lg font-medium">ไม่พบข้อมูลงานขนส่ง</p>
                      <p className="text-sm">ลองเปลี่ยนเงื่อนไขการค้นหาใหม่</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-blue-600">#{job.id.split('-')[0].toUpperCase()}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        {new Date(job.created_at).toLocaleDateString('th-TH')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-md">
                        <div className="flex gap-2">
                          <span className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 shrink-0"></span>
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-300" title={cleanAddress(job.pickup_address)}>
                            {cleanAddress(job.pickup_address)}
                          </p>
                        </div>
                        <div className="border-l-2 border-slate-200 dark:border-slate-700 ml-1 h-3 my-0.5"></div>
                        <div className="flex gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-300" title={cleanAddress(job.dropoff_address)}>
                            {cleanAddress(job.dropoff_address)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 w-fit px-2 py-0.5 rounded">
                        {job.vehicle_type} • {job.distance_km} กม.
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-slate-900 dark:text-white">฿{Number(job.price).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(job.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setSelectedBooking(job)}
                          className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 dark:bg-slate-800 rounded-lg transition-colors" 
                          title="ดูรายละเอียด"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => deleteBooking(job.id)}
                          className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 rounded-lg transition-colors" 
                          title="ลบงาน"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <Search size={20} />
                </div>
                <div>
                  <h3 className="font-black text-xl text-slate-900 dark:text-white">รายละเอียดงานขนส่ง</h3>
                  <p className="text-sm font-mono text-slate-500">#{selectedBooking.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedBooking(null)}
                className="p-2 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-700">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">ข้อมูลงาน</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-400">สถานะ</p>
                        <div className="mt-1">{getStatusBadge(selectedBooking.status)}</div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">วันที่สร้าง</p>
                        <p className="font-medium text-sm mt-1">{new Date(selectedBooking.created_at).toLocaleString('th-TH')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">ราคารวม</p>
                        <p className="font-black text-lg text-blue-600">฿{Number(selectedBooking.price).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">รหัสลูกค้า / รหัสคนขับ</p>
                        <p className="font-mono text-xs mt-1 truncate" title={selectedBooking.customer_id}>{selectedBooking.customer_id.substring(0,8)}...</p>
                        <p className="font-mono text-xs truncate text-amber-600" title={selectedBooking.driver_id}>{selectedBooking.driver_id ? selectedBooking.driver_id.substring(0,8) + "..." : "รอคนขับรับงาน"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 relative">
                     <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">เส้นทาง</p>
                     
                     <div className="relative pl-6 space-y-4">
                        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                        <div className="relative">
                          <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-slate-400 border-2 border-white dark:border-slate-900 z-10"></div>
                          <p className="text-xs text-slate-400">จุดรับสินค้า</p>
                          <p className="font-medium text-sm">{cleanAddress(selectedBooking.pickup_address)}</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-blue-600 border-2 border-white dark:border-slate-900 z-10"></div>
                          <p className="text-xs text-slate-400">จุดส่งสินค้า</p>
                          <p className="font-medium text-sm">{cleanAddress(selectedBooking.dropoff_address)}</p>
                        </div>
                     </div>
                  </div>
                </div>
              </div>

              {/* GPS Map if applicable */}
              {(selectedBooking.status === 'in_transit' || selectedBooking.status === 'completed') && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Navigation size={14} /> แผนที่ GPS Tracking
                  </p>
                  <div className="h-[250px] w-full rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700">
                    <TrackingMapWrapper 
                      pickup={getMockCoordinates(selectedBooking.pickup_address, true)}
                      dropoff={getMockCoordinates(selectedBooking.dropoff_address, false)}
                    />
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
