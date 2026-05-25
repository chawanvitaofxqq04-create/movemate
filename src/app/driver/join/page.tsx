import Link from "next/link";
import { Wallet, CalendarHeart, ShieldCheck } from "lucide-react";

export default function JoinDriverPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full">
      
      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-24 px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-black mb-6">ร่วมเป็นครอบครัวเดียวกับเรา</h1>
        <p className="text-xl max-w-2xl mx-auto mb-10 text-slate-300">
          ขับรถรับส่งสินค้าหรือผู้โดยสาร สร้างรายได้เสริมได้อย่างอิสระ รับเงินไว ไม่จำกัดเวลา
        </p>
        <Link href="/driver" className="bg-brand-primary text-white px-10 py-4 rounded font-bold text-xl hover:bg-orange-600 transition-colors">
          สมัครเป็นคนขับอิสระ
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-black text-center mb-16">ทำไมถึงต้องขับกับเรา?</h2>
        <div className="grid md:grid-cols-3 gap-10">
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
            <Wallet size={48} className="text-brand-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">รายได้ดี รับเงินไว</h3>
            <p className="text-slate-600">รับผลตอบแทนสูง ถอนเงินเข้าบัญชีได้รวดเร็ว มีงานให้เลือกตลอด 24 ชั่วโมง</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
            <CalendarHeart size={48} className="text-brand-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">อิสระทุกการทำงาน</h3>
            <p className="text-slate-600">เป็นเจ้านายตัวเอง เลือกเวลาวิ่งงานได้ตามใจชอบ ไม่บังคับกะ</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
            <ShieldCheck size={48} className="text-brand-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">มีประกันคุ้มครอง</h3>
            <p className="text-slate-600">เรามีประกันคุ้มครองทั้งตัวคุณและสินค้าตลอดการเดินทาง อุ่นใจได้แน่นอน</p>
          </div>
        </div>
      </div>
    </div>
  );
}
