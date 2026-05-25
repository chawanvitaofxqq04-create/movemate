import Link from "next/link";
import { ArrowRight, Wallet, Clock, Map, CheckCircle2, Truck, Star } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function JoinDriverPage() {
  const dict = await getDictionary();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full font-sans">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 py-24 px-4 text-center text-white overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl mix-blend-multiply"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-bold mb-6 text-amber-300">
            <span className="flex h-2 w-2 rounded-full bg-amber-400"></span>
            {dict.joinDriver.badge}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-black mb-6 tracking-tight drop-shadow-sm leading-tight">
            {dict.joinDriver.heroTitle1} <br className="hidden md:block" />
            <span className="text-amber-400">{dict.joinDriver.heroTitle2}</span>
          </h1>
          <p className="text-xl mx-auto mb-10 text-slate-300 font-medium max-w-2xl">
            {dict.joinDriver.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="w-full sm:w-auto bg-amber-400 text-slate-900 px-8 py-4 rounded-xl font-black text-lg hover:bg-amber-500 hover:shadow-xl hover:shadow-amber-400/30 hover:scale-105 transition-all duration-300 border border-amber-500 flex items-center justify-center gap-2">
              {dict.joinDriver.btnApplyNow} <ArrowRight size={20} />
            </Link>
            <Link href="#requirements" className="w-full sm:w-auto bg-slate-800/80 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-700 transition-all duration-300 border border-slate-600">
              {dict.joinDriver.btnRequirements}
            </Link>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="max-w-7xl mx-auto px-4 py-24 relative z-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-slate-900 dark:text-white">{dict.joinDriver.whyTitle}</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">{dict.joinDriver.whySubtitle}</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600 mb-6 group-hover:scale-110 transition-transform">
              <Wallet size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.joinDriver.benefit1Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.joinDriver.benefit1Desc}
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
              <Clock size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.joinDriver.benefit2Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.joinDriver.benefit2Desc}
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600 mb-6">
              <Star size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.joinDriver.benefit3Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.joinDriver.benefit3Desc}
            </p>
          </div>
        </div>
      </div>

      {/* Requirements Section */}
      <div id="requirements" className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-6 text-slate-900 dark:text-white">{dict.joinDriver.reqTitle}</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">{dict.joinDriver.reqSubtitle}</p>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center font-black text-xl">1</div>
                  <div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{dict.joinDriver.reqDriverTitle}</h4>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDriver1}</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDriver2}</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDriver3}</li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center font-black text-xl">2</div>
                  <div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{dict.joinDriver.reqDocTitle}</h4>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDoc1}</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDoc2}</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDoc3}</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> {dict.joinDriver.reqDoc4}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-400/20 to-blue-600/20 rounded-[3rem] transform rotate-3 scale-105"></div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-[3rem] p-8 md:p-12 relative z-10 border border-slate-200 dark:border-slate-700 shadow-2xl">
                <Truck size={48} className="text-amber-500 mb-6" />
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{dict.joinDriver.vehicleTitle}</h3>
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{dict.joinDriver.vehicle1Title}</div>
                    <div className="text-sm text-slate-500">{dict.joinDriver.vehicle1Desc}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{dict.joinDriver.vehicle2Title}</div>
                    <div className="text-sm text-slate-500">{dict.joinDriver.vehicle2Desc}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{dict.joinDriver.vehicle3Title}</div>
                    <div className="text-sm text-slate-500">{dict.joinDriver.vehicle3Desc}</div>
                  </div>
                </div>
                <Link href="/login" className="w-full block text-center mt-8 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-xl font-black text-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors shadow-lg">
                  {dict.joinDriver.btnCreateAccount}
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
