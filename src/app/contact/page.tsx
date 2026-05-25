"use client";

import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

export default function ContactPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full font-sans">
      
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 to-brand-primary text-white pt-24 pb-32 px-4 text-center rounded-b-[4rem] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-3xl mx-auto relative z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight">{t('contact.title')}</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
            {t('contact.subtitle')}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 w-full">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 w-full">
          
          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-brand-primary rounded-full"></span>
              {t('contact.infoTitle')}
            </h2>
            
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 flex items-start gap-5 hover:border-brand-primary transition-colors">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-brand-primary rounded-xl flex items-center justify-center shrink-0">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-500 text-sm mb-1">{t('contact.callCenter')}</h3>
                <p className="text-xl font-black text-slate-900 dark:text-white">02-XXX-XXXX</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 flex items-start gap-5 hover:border-brand-primary transition-colors">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-500 text-sm mb-1">{t('contact.email')}</h3>
                <p className="text-lg font-bold text-slate-900 dark:text-white">support@movemate.co.th</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 flex items-start gap-5 hover:border-brand-primary transition-colors">
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-500 text-sm mb-1">{t('contact.hq')}</h3>
                <p className="font-medium text-slate-900 dark:text-white leading-relaxed">
                  {t('contact.hqAddress')}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 flex items-start gap-5 hover:border-brand-primary transition-colors">
              <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-500 text-sm mb-1">{t('contact.hours')}</h3>
                <p className="font-bold text-slate-900 dark:text-white">{t('contact.hoursDetail')}</p>
                <p className="text-sm text-slate-500 mt-1">Live Chat ให้บริการ 24 ชั่วโมง</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 p-8 md:p-10">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">{t('contact.formTitle')}</h2>
              <p className="text-slate-500 mb-8">{t('contact.formDesc')}</p>
              
              <form className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('contact.labelName')}</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                      placeholder={t('contact.placeholderName')}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('contact.labelPhone')}</label>
                    <input 
                      type="tel" 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                      placeholder="08X-XXX-XXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('contact.labelEmail')}</label>
                  <input 
                    type="email" 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('contact.labelTopic')}</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all appearance-none cursor-pointer">
                    <option>แจ้งปัญหาการใช้งาน / ร้องเรียน</option>
                    <option>สอบถามข้อมูลบริการ</option>
                    <option>สมัครพาร์ทเนอร์คนขับ</option>
                    <option>ติดต่อธุรกิจ (B2B)</option>
                    <option>อื่นๆ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('contact.labelDetails')}</label>
                  <textarea 
                    rows={4}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all resize-none"
                    placeholder={t('contact.placeholderDetails')}
                  ></textarea>
                </div>

                <button 
                  type="button" 
                  className="w-full bg-brand-primary hover:bg-blue-600 text-white font-bold text-lg rounded-xl px-6 py-4 flex items-center justify-center gap-2 transition-colors shadow-lg shadow-brand-primary/30"
                >
                  <Send size={20} />
                  {t('contact.btnSend')}
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
