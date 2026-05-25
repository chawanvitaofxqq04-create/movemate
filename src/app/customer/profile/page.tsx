"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { User, Phone, Mail, ShieldCheck, Save } from "lucide-react";

export default function CustomerProfile() {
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">โปรไฟล์ของฉัน</h1>
          <p className="text-slate-500">จัดการข้อมูลส่วนตัวของคุณ</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
        
        <div className="flex flex-col md:flex-row gap-8 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
          <div className="w-24 h-24 bg-brand-primary/10 text-brand-primary rounded-full flex items-center justify-center text-4xl font-black shrink-0">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold mb-1">{user?.email}</h2>
            <div className="flex items-center gap-2 text-brand-primary font-medium bg-brand-primary/10 px-3 py-1 rounded-full w-fit text-sm">
              <ShieldCheck size={16} />
              บัญชีลูกค้า (Customer)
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

          <div className="pt-4">
            <button 
              type="submit" disabled={saving}
              className="bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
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
