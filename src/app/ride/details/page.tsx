import Link from "next/link";
import { ArrowLeft, Car, CheckCircle2, Shield, CreditCard, Map } from "lucide-react";

export default function RideDetailsPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* Header */}
      <div className="bg-indigo-700 text-white pt-10 pb-20 px-4 rounded-b-[3rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl mix-blend-overlay"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <Link href="/ride" className="inline-flex items-center gap-2 text-indigo-200 hover:text-white transition-colors font-bold mb-6">
            <ArrowLeft size={20} /> กลับไปหน้าหลัก
          </Link>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 drop-shadow-sm">รายละเอียดบริการ Ride</h1>
          <p className="text-xl text-indigo-100 font-medium">ทุกเรื่องที่คุณควรรู้เกี่ยวกับบริการเรียกรถรับ-ส่งผู้โดยสารของเรา</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-10 relative z-20 space-y-8">
        
        {/* Car Types */}
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
              <Car size={24} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">ประเภทรถที่ให้บริการ</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200">JustGrab / Ride (Standard)</h4>
                <p className="text-sm text-slate-500">รถยนต์ 4 ที่นั่งทั่วไป เหมาะสำหรับเดินทาง 1-2 คน</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">เริ่มต้น 45 บาท</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200">Ride Premium</h4>
                <p className="text-sm text-slate-500">รถยนต์ขนาดใหญ่/หรูหรา 4 ที่นั่ง นั่งสบาย กว้างขวาง</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">เริ่มต้น 75 บาท</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200">Ride SUV / XL</h4>
                <p className="text-sm text-slate-500">รถยนต์อเนกประสงค์ 6-7 ที่นั่ง เหมาะสำหรับกลุ่มเพื่อนหรือครอบครัว</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">เริ่มต้น 120 บาท</span>
              </div>
            </div>
          </div>
        </div>

        {/* Features & Safety */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                <Shield size={24} />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">มาตรฐานความปลอดภัย</h2>
            </div>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">ตรวจสอบประวัติอาชญากรรมคนขับทุกคน 100%</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">ระบบติดตามการเดินทาง GPS Real-time พร้อมปุ่มฉุกเฉิน (SOS)</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">ประกันอุบัติเหตุคุ้มครองตลอดการเดินทางทั้งคนขับและผู้โดยสาร</span>
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                <CreditCard size={24} />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">การชำระเงิน</h2>
            </div>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">ชำระด้วยเงินสด (Cash)</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">โอนผ่านบัญชีธนาคาร / PromptPay</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-600 dark:text-slate-400">ตัดบัตรเครดิต / เดบิต อัตโนมัติ (Coming Soon)</span>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
