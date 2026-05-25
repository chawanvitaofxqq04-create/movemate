import Link from "next/link";
import { Car, MapPin, Shield, Clock, ArrowRight, UserCheck } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function RidePage() {
  const dict = await getDictionary();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full font-sans">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-indigo-700 via-indigo-600 to-indigo-800 py-24 px-4 text-center text-white overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 rounded-full bg-white/10 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 rounded-full bg-indigo-900/40 blur-3xl mix-blend-multiply"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-sm font-bold mb-6">
            <span className="flex h-2 w-2 rounded-full bg-amber-400"></span>
            {dict.ride.badge}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-black mb-6 tracking-tight drop-shadow-sm leading-tight">
            {dict.ride.heroTitle1} <br className="hidden md:block" />
            <span className="text-amber-300">{dict.ride.heroTitle2}</span>
          </h1>
          <p className="text-xl mx-auto mb-10 text-indigo-100 font-medium max-w-2xl">
            {dict.ride.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/customer" className="w-full sm:w-auto bg-amber-400 text-slate-900 px-8 py-4 rounded-xl font-black text-lg hover:bg-amber-500 hover:shadow-xl hover:shadow-amber-400/30 hover:scale-105 transition-all duration-300 border border-amber-500 flex items-center justify-center gap-2">
              {dict.ride.btnRideNow} <ArrowRight size={20} />
            </Link>
            <Link href="/ride/details" className="w-full sm:w-auto bg-indigo-800/50 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-800 transition-all duration-300 border border-indigo-500/30">
              {dict.ride.btnDetails}
            </Link>
          </div>
        </div>
      </div>

      {/* Booking Form Preview */}
      <div className="max-w-4xl mx-auto w-full px-4 relative z-20 -mt-12">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 md:p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-indigo-100 border-[3px] border-indigo-600"></div>
              <input type="text" placeholder={dict.ride.pickupPlaceholder} className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 font-medium transition-colors hover:border-indigo-300" />
            </div>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-rose-100 border-[3px] border-rose-500"></div>
              <input type="text" placeholder={dict.ride.dropoffPlaceholder} className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 font-medium transition-colors hover:border-indigo-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="max-w-7xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-slate-900 dark:text-white">{dict.ride.featureTitle}</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">{dict.ride.featureSubtitle}</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg hover:shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
              <Car size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.ride.feature1Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.ride.feature1Desc}
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg hover:shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600 mb-6">
              <Shield size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.ride.feature2Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.ride.feature2Desc}
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg hover:shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center hover:-translate-y-2 transition-all duration-300">
            <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600 mb-6">
              <UserCheck size={40} />
            </div>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">{dict.ride.feature3Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              {dict.ride.feature3Desc}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
