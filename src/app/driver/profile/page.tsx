"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { User, Phone, Mail, ShieldCheck, Save, Truck, Star } from "lucide-react";

export default function DriverProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  
  // Form states
  const [phone, setPhone] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      window.location.href = "/login";
      return;
    }
    setUser(session.user);
    
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (data) {
      setProfile(data);
      setPhone(data.phone || "");
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    
    const { error } = await supabase
      .from('profiles')
      .update({ phone })
      .eq('id', user.id);
      
    if (error) {
      alert("เกิดข้อผิดพลาด: " + error.message);
    } else {
      alert("บันทึกข้อมูลเรียบร้อยแล้ว!");
    }
    setSaving(false);
  };

  if (loading) return <div className="p-8">กำลังโหลดข้อมูล...</div>;

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
          <User size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">โปรไฟล์คนขับ</h1>
          <p className="text-slate-500">จัดการข้อมูลและรายละเอียดบัญชีของคุณ</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
        
        <div className="flex flex-col md:flex-row gap-8 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
          <div className="w-24 h-24 bg-gradient-to-br from-brand-primary to-orange-400 text-white rounded-full flex items-center justify-center text-4xl font-black shrink-0 shadow-lg shadow-brand-primary/30">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">{user?.email}</h2>
            <div className="flex flex-wrap gap-2 mt-2">
              <div className="flex items-center gap-1.5 text-brand-primary font-medium bg-brand-primary/10 px-3 py-1 rounded-full text-sm">
                <Truck size={16} />
                คนขับรถ (Driver)
              </div>
              <div className="flex items-center gap-1.5 text-amber-600 font-medium bg-amber-50 px-3 py-1 rounded-full text-sm border border-amber-200">
                <Star size={16} className="fill-amber-400" />
                คะแนน 5.0
              </div>
            </div>
            <p className="text-slate-500 text-sm mt-3">
              เข้าร่วมเมื่อ: {new Date(profile?.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">อีเมล (อ่านได้อย่างเดียว)</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="email" disabled value={user?.email || ""}
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 font-medium cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">เบอร์โทรศัพท์</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="เช่น 0812345678"
                  className="w-full pl-12 pr-4 py-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-primary outline-none transition-all font-medium"
                />
              </div>
            </div>
          </div>

          {/* Fake Document Upload Section */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">เอกสารยืนยันตัวตน</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="border border-slate-200 dark:border-slate-700 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-emerald-500" size={24} />
                  <div>
                    <p className="font-medium text-sm">ใบอนุญาตขับขี่</p>
                    <p className="text-xs text-emerald-600">ยืนยันแล้ว</p>
                  </div>
                </div>
              </div>
              <div className="border border-slate-200 dark:border-slate-700 p-4 rounded-xl flex items-center justify-between opacity-50">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-slate-400" size={24} />
                  <div>
                    <p className="font-medium text-sm">สมุดบัญชีธนาคาร</p>
                    <p className="text-xs text-slate-500">รอการตรวจสอบ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="submit" disabled={saving}
              className="w-full md:w-auto bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save size={20} />
              {saving ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
