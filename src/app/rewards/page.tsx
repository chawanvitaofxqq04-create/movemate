import { Gift, Star, Gem, Trophy } from "lucide-react";
import { getDictionary } from "@/utils/i18n";

export default async function RewardsPage() {
  const dict = await getDictionary();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full">
      
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 rounded-full bg-white/10 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 rounded-full bg-blue-900/40 blur-3xl mix-blend-multiply"></div>
        <div className="relative z-10">
          <Gift size={64} className="mx-auto mb-6 text-amber-300 drop-shadow-lg" />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 tracking-tight drop-shadow-sm">{dict.rewards.heroTitle}</h1>
          <p className="text-xl max-w-2xl mx-auto text-blue-100 font-medium">
            {dict.rewards.heroSubtitle}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-12">{dict.rewards.tierTitle}</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 w-full left-0 h-2 bg-slate-300"></div>
            <Star size={40} className="text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">{dict.rewards.memberTitle}</h3>
            <p className="text-sm text-slate-500 mb-6">{dict.rewards.memberPoints}</p>
            <ul className="text-left text-sm text-slate-600 space-y-2">
              <li>{dict.rewards.memberBen1}</li>
              <li>{dict.rewards.memberBen2}</li>
            </ul>
          </div>
          <div className="bg-white border border-brand-primary rounded-2xl p-8 text-center relative overflow-hidden shadow-lg shadow-orange-500/10 scale-105 z-10">
            <div className="absolute top-0 w-full left-0 h-2 bg-brand-primary"></div>
            <Gem size={40} className="text-brand-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2 text-brand-primary">{dict.rewards.goldTitle}</h3>
            <p className="text-sm text-slate-500 mb-6">{dict.rewards.goldPoints}</p>
            <ul className="text-left text-sm text-slate-600 space-y-2">
              <li>{dict.rewards.goldBen1}</li>
              <li>{dict.rewards.goldBen2}</li>
              <li>{dict.rewards.goldBen3}</li>
            </ul>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center relative overflow-hidden text-white">
            <div className="absolute top-0 w-full left-0 h-2 bg-gradient-to-r from-amber-300 to-yellow-500"></div>
            <Trophy size={40} className="text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2 text-yellow-500">{dict.rewards.platTitle}</h3>
            <p className="text-sm text-slate-400 mb-6">{dict.rewards.platPoints}</p>
            <ul className="text-left text-sm text-slate-300 space-y-2">
              <li>{dict.rewards.platBen1}</li>
              <li>{dict.rewards.platBen2}</li>
              <li>{dict.rewards.platBen3}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
