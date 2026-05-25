import Link from "next/link";
import { HelpCircle, FileText, MessageCircle, AlertCircle, Search, ChevronRight } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function HelpCenterPage() {
  const dict = await getDictionary();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full font-sans">
      
      {/* Hero Search */}
      <div className="bg-gradient-to-br from-blue-700 to-indigo-900 text-white pt-24 pb-32 px-4 text-center rounded-b-[4rem] shadow-xl">
        <div className="max-w-3xl mx-auto">
          <HelpCircle size={48} className="mx-auto mb-6 text-blue-300" />
          <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">{dict.help.title}</h1>
          <p className="text-xl text-blue-100 mb-10">{dict.help.subtitle}</p>
          
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
            <input 
              type="text" 
              placeholder={dict.help.searchPlaceholder} 
              className="w-full pl-14 pr-6 py-5 bg-white rounded-2xl text-slate-800 text-lg shadow-lg focus:outline-none focus:ring-4 focus:ring-amber-400/50 transition-all"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-primary text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-600 transition-colors">
              {dict.help.btnSearch}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Categories */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 w-full relative z-20">
        <div className="grid md:grid-cols-3 gap-6">
          <Link href="#customer" className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 hover:-translate-y-2 transition-transform group">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-brand-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FileText size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">{dict.help.catCustomer}</h3>
            <p className="text-slate-500">{dict.help.catCustomerDesc}</p>
          </Link>
          <Link href="#driver" className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 hover:-translate-y-2 transition-transform group">
            <div className="w-16 h-16 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">{dict.help.catDriver}</h3>
            <p className="text-slate-500">{dict.help.catDriverDesc}</p>
          </Link>
          <Link href="/contact" className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 hover:-translate-y-2 transition-transform group">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <MessageCircle size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">{dict.help.catContact}</h3>
            <p className="text-slate-500">{dict.help.catContactDesc}</p>
          </Link>
        </div>
      </div>

      {/* FAQ Sections */}
      <div className="max-w-4xl mx-auto px-4 py-24 w-full space-y-16">
        
        <div id="customer">
          <h2 className="text-3xl font-black mb-8 text-slate-900 dark:text-white flex items-center gap-3">
            <span className="w-2 h-8 bg-brand-primary rounded-full"></span>
            {dict.help.faqCustomer}
          </h2>
          <div className="space-y-4">
            {[
              "จะเรียกรถขนส่งได้อย่างไร?",
              "สามารถติดตามสถานะคนขับได้ที่ไหน?",
              "มีช่องทางการชำระเงินแบบใดบ้าง?",
              "หากต้องการยกเลิกงาน ต้องทำอย่างไร?"
            ].map((q, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center cursor-pointer hover:border-brand-primary transition-colors">
                <span className="font-bold text-slate-700 dark:text-slate-300">{q}</span>
                <ChevronRight className="text-slate-400" />
              </div>
            ))}
          </div>
        </div>

        <div id="driver">
          <h2 className="text-3xl font-black mb-8 text-slate-900 dark:text-white flex items-center gap-3">
            <span className="w-2 h-8 bg-amber-500 rounded-full"></span>
            {dict.help.faqDriver}
          </h2>
          <div className="space-y-4">
            {[
              "เอกสารที่ใช้ในการสมัครมีอะไรบ้าง?",
              "ถอนเงินรายได้เข้าบัญชีได้เมื่อไหร่?",
              "ทำไมถึงไม่เห็นงานในพื้นที่?",
              "ระดับดาว (Rating) มีผลต่อการรับงานหรือไม่?"
            ].map((q, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center cursor-pointer hover:border-amber-500 transition-colors">
                <span className="font-bold text-slate-700 dark:text-slate-300">{q}</span>
                <ChevronRight className="text-slate-400" />
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
