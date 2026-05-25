import Link from "next/link";
import { Truck, PackageSearch, ArrowRight, ShieldCheck, Clock, Globe } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function Home() {
  const dict = await getDictionary();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 w-full overflow-hidden">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 pt-24 pb-32 lg:pt-36 lg:pb-48 overflow-hidden rounded-b-[3rem] lg:rounded-b-[5rem] shadow-2xl">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-white opacity-10 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-10 w-72 h-72 rounded-full bg-blue-900 opacity-30 blur-2xl mix-blend-multiply"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white flex flex-col lg:flex-row items-center gap-12">
          <div className="max-w-2xl flex-1 text-center lg:text-left">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-[1.1] drop-shadow-lg">
              {dict.home.heroTitle1} <br className="hidden md:block"/>
              <span className="text-amber-300">{dict.home.heroTitle2}</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 font-medium mb-10 max-w-xl mx-auto lg:mx-0 drop-shadow-md">
              {dict.home.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/login" className="bg-amber-400 text-slate-900 px-8 py-4 rounded-xl font-black text-lg hover:bg-amber-500 hover:shadow-xl hover:shadow-amber-400/30 hover:scale-105 transition-all duration-300 border border-amber-500">
                {dict.home.startFree}
              </Link>
              <Link href="/delivery" className="bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 hover:border-white transition-all duration-300 backdrop-blur-sm">
                {dict.home.viewServices}
              </Link>
            </div>
          </div>
          
          <div className="flex-1 hidden lg:block">
            {/* Interactive Mockup Component */}
            <div className="relative w-full aspect-square max-w-[420px] mx-auto group">
              {/* Decorative background layer */}
              <div className="absolute inset-0 bg-white/20 rounded-[3rem] rotate-6 backdrop-blur-md border border-white/30 shadow-2xl transition-all duration-700 group-hover:rotate-12 group-hover:scale-105 group-hover:bg-white/30"></div>
              
              {/* Main App Card */}
              <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 rounded-[3rem] -rotate-3 p-8 shadow-2xl border border-white/50 dark:border-slate-800/50 flex flex-col backdrop-blur-xl transition-all duration-700 group-hover:rotate-0 group-hover:scale-105">
                
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform duration-500">
                    <Truck size={28} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white text-xl">MoveMate</h4>
                    <p className="text-xs text-slate-500 font-bold tracking-wider uppercase">Book a vehicle</p>
                  </div>
                </div>

                {/* Form fields mockup */}
                <div className="space-y-4 mb-8 relative">
                  {/* Connecting line */}
                  <div className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-slate-200 dark:bg-slate-700 z-0"></div>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-center gap-4 relative z-10 transition-colors hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer">
                    <div className="bg-slate-200 dark:bg-slate-700 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 flex-shrink-0"></div>
                    <span className="text-sm font-semibold text-slate-400">Current Location</span>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-800 flex items-center gap-4 relative z-10 transition-colors hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer">
                    <div className="bg-blue-500 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 flex-shrink-0 shadow-[0_0_0_2px_rgba(59,130,246,0.3)]"></div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Destination</span>
                  </div>
                </div>

                {/* Vehicle Selection Mockup */}
                <div className="flex gap-3 mb-8">
                  <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500 rounded-2xl p-3 py-4 flex flex-col items-center justify-center text-blue-700 dark:text-blue-400 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                     <Truck size={24} className="mb-2" />
                     <span className="text-[10px] font-black uppercase tracking-wider">Pick-up</span>
                  </div>
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-2xl p-3 py-4 flex flex-col items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                     <PackageSearch size={24} className="mb-2" />
                     <span className="text-[10px] font-bold uppercase tracking-wider">Box Truck</span>
                  </div>
                </div>

                <div className="mt-auto">
                  <button className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-lg py-4 rounded-xl transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group/btn">
                    {dict.home.confirmBooking}
                    <ArrowRight size={20} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Portals Areas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full relative z-20 -mt-16 lg:-mt-24">
        <div className="grid md:grid-cols-2 gap-8 w-full">
          {/* Customer Card */}
          <Link 
            href="/customer" 
            className="group glass-panel bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-8 md:p-10 shadow-xl hover:shadow-2xl hover:shadow-brand-primary/20 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600/10 to-blue-800/10 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                <PackageSearch size={40} className="text-brand-primary" />
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full group-hover:bg-brand-primary group-hover:text-white transition-colors duration-500 shadow-sm">
                <ArrowRight size={24} />
              </div>
            </div>
            <h2 className="text-3xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">{dict.home.customerTitle}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium leading-relaxed">
              {dict.home.customerDesc}
            </p>
          </Link>

          {/* Driver Card */}
          <Link 
            href="/driver" 
            className="group glass-panel bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-8 md:p-10 shadow-xl hover:shadow-2xl hover:shadow-brand-primary/20 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400/20 to-amber-600/20 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                <Truck size={40} className="text-amber-500 dark:text-amber-400" />
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full group-hover:bg-amber-500 group-hover:text-white transition-colors duration-500 shadow-sm">
                <ArrowRight size={24} />
              </div>
            </div>
            <h2 className="text-3xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">{dict.home.driverTitle}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium leading-relaxed">
              {dict.home.driverDesc}
            </p>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-slate-900 dark:text-white">{dict.home.whyTitle}</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">{dict.home.whySubtitle}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Clock size={32} />
            </div>
            <h3 className="text-xl font-bold mb-3">{dict.home.feature1Title}</h3>
            <p className="text-slate-500">{dict.home.feature1Desc}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-bold mb-3">{dict.home.feature2Title}</h3>
            <p className="text-slate-500">{dict.home.feature2Desc}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Globe size={32} />
            </div>
            <h3 className="text-xl font-bold mb-3">{dict.home.feature3Title}</h3>
            <p className="text-slate-500">{dict.home.feature3Desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
