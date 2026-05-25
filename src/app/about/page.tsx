import Link from "next/link";
import { Building2, Globe, Users, Trophy, Target, ShieldCheck, ArrowRight } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function AboutPage() {
  const dict = await getDictionary();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full font-sans">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-900 py-32 px-4 text-center text-white overflow-hidden rounded-b-[4rem] shadow-2xl">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-[30rem] h-[30rem] rounded-full bg-white/5 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-[40rem] h-[40rem] rounded-full bg-blue-500/20 blur-3xl mix-blend-multiply"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-bold mb-8">
            <Building2 size={16} /> {dict.about.badge}
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 tracking-tight drop-shadow-lg">
            {dict.about.heroTitle1} <br className="hidden md:block" />
            <span className="text-amber-400">{dict.about.heroTitle2}</span>
          </h1>
          <p className="text-xl md:text-2xl mx-auto text-blue-100 font-medium max-w-3xl leading-relaxed">
            {dict.about.heroSubtitle}
          </p>
        </div>
      </div>

      {/* Stats/Vision */}
      <div className="max-w-7xl mx-auto px-4 relative z-20 -mt-16 w-full">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 text-center">
            <h3 className="text-5xl font-black text-brand-primary mb-2">1M+</h3>
            <p className="text-slate-600 font-bold">{dict.about.stat1}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 text-center">
            <h3 className="text-5xl font-black text-amber-500 mb-2">50K+</h3>
            <p className="text-slate-600 font-bold">{dict.about.stat2}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 text-center">
            <h3 className="text-5xl font-black text-emerald-500 mb-2">99%</h3>
            <p className="text-slate-600 font-bold">{dict.about.stat3}</p>
          </div>
        </div>
      </div>

      {/* Our Mission */}
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 text-brand-primary font-bold">
              <Target size={20} /> {dict.about.missionBadge}
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
              {dict.about.missionTitle}
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {dict.about.missionDesc}
            </p>
            
            <div className="grid sm:grid-cols-2 gap-6 pt-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 shrink-0 bg-blue-50 dark:bg-blue-900/20 text-brand-primary rounded-2xl flex items-center justify-center">
                  <Globe size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">{dict.about.techTitle}</h4>
                  <p className="text-sm text-slate-500">{dict.about.techDesc}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 shrink-0 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">{dict.about.safeTitle}</h4>
                  <p className="text-sm text-slate-500">{dict.about.safeDesc}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative h-[600px] w-full rounded-[3rem] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800">
              <img src="/images/logistics_hero.png" alt="MoveMate Logistics Team" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-10">
               <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl text-white w-full">
                  <div className="flex items-center gap-4 mb-2">
                    <Trophy className="text-amber-400" />
                    <h3 className="font-bold text-xl">{dict.about.leaderBadge}</h3>
                  </div>
                  <p className="text-white/80">{dict.about.leaderDesc}</p>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-slate-900 py-24 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-6">{dict.about.ctaTitle}</h2>
        <p className="text-slate-400 mb-10 max-w-2xl mx-auto text-lg">
          {dict.about.ctaDesc}
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/customer" className="bg-brand-primary hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold transition-colors">
            {dict.about.btnCustomer}
          </Link>
          <Link href="/join-driver" className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold transition-colors">
            {dict.about.btnDriver}
          </Link>
        </div>
      </div>

    </div>
  );
}
