"use client";

import { useState, useEffect } from "react";
import { Package, Lock, Mail, User, Phone, ArrowRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { supabase } from "@/utils/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";

function LoginContent() {
  const searchParams = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  useEffect(() => {
    if (searchParams.get("mode") === "signup") {
      setIsSignUp(true);
    } else {
      setIsSignUp(false);
    }
  }, [searchParams]);

  // Extra fields for signup
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"customer" | "driver">("customer");
  
  const [isLoading, setIsLoading] = useState(false);
  
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            role: role,
          }
        }
      });
      if (error) {
        alert(t('login.alertSignupError') + error.message);
      } else {
        // Automatically insert profile since we are sure about the role
        if (data.user) {
          await supabase.from('profiles').insert([{ 
            id: data.user.id, 
            role: role, 
            full_name: fullName || email.split('@')[0],
            phone: phone || '-'
          }]);
        }
        alert(t('login.alertSignupSuccess'));
        setIsSignUp(false);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        alert(t('login.alertLoginError') + error.message);
      } else {
        // Fetch profile to redirect to correct dashboard
        if (data.user) {
          const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single();
          if (profile && profile.role) {
            window.location.href = `/${profile.role}`;
          } else {
            window.location.href = "/";
          }
        } else {
          window.location.href = "/";
        }
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950 font-sans">
      
      {/* Left Side: Graphic / Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 relative bg-slate-900 overflow-hidden items-center justify-center">
        {/* The generated hero image */}
        <div className="absolute inset-0 w-full h-full">
          <Image 
            src="/login-hero.png" 
            alt="Delivery Hero" 
            layout="fill" 
            objectFit="cover"
            className="opacity-60 mix-blend-luminosity hover:mix-blend-normal hover:opacity-80 transition-all duration-1000 scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/40 to-transparent mix-blend-overlay"></div>
        </div>
        
        {/* Content over image */}
        <div className="relative z-10 w-full max-w-lg p-12 text-white">
          <div className="mb-8 flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <Package size={24} className="text-blue-600" />
            </div>
            <span className="text-2xl font-black tracking-tight">MoveMate</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-black leading-[1.1] mb-6">
            The Future of <br/><span className="text-blue-400">Logistics</span> is Here.
          </h1>
          <p className="text-lg text-slate-300 font-medium mb-12">
            Join thousands of businesses and drivers in Thailand's fastest growing delivery network. Fast, secure, and transparent.
          </p>
          
          <div className="flex items-center gap-4 text-sm font-bold text-slate-300 bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl w-max border border-white/10">
            <ShieldCheck className="text-emerald-400" size={20} />
            Secure Enterprise-grade Platform
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 lg:px-20 xl:px-32 relative overflow-hidden bg-slate-50 dark:bg-slate-950">
        
        {/* Back to Home Button */}
        <Link href="/" className="absolute top-8 left-6 lg:left-12 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3"></div>

        <div className="w-full max-w-md mx-auto relative z-10">
          
          <div className="mb-10">
            <h2 className="text-3xl lg:text-4xl font-black mb-3 text-slate-900 dark:text-white tracking-tight">
              {isSignUp ? t('login.signupTitle') : t('login.loginTitle')}
            </h2>
            <p className="text-slate-500 font-medium text-lg">
              {isSignUp ? t('login.signupSubtitle') : t('login.loginSubtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignUp && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1 space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('login.fullNameLabel')}</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all font-medium hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                        placeholder={t('login.fullNamePlaceholder')}
                      />
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1 space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('login.phoneLabel')}</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all font-medium hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                        placeholder={t('login.phonePlaceholder')}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('login.roleLabel')}</label>
                  <div className="flex gap-4">
                    <label className="flex-1 cursor-pointer">
                      <input 
                        type="radio" name="role" value="customer"
                        checked={role === "customer"} onChange={() => setRole("customer")}
                        className="sr-only peer"
                      />
                      <div className="text-center py-4 border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl peer-checked:border-blue-600 peer-checked:bg-blue-50 dark:peer-checked:bg-blue-900/20 transition-all shadow-sm">
                        <span className="block font-black text-slate-700 dark:text-slate-300 peer-checked:text-blue-600 dark:peer-checked:text-blue-400">{t('login.roleCustomer')}</span>
                      </div>
                    </label>
                    <label className="flex-1 cursor-pointer">
                      <input 
                        type="radio" name="role" value="driver"
                        checked={role === "driver"} onChange={() => setRole("driver")}
                        className="sr-only peer"
                      />
                      <div className="text-center py-4 border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl peer-checked:border-amber-500 peer-checked:bg-amber-50 dark:peer-checked:bg-amber-900/20 transition-all shadow-sm">
                        <span className="block font-black text-slate-700 dark:text-slate-300 peer-checked:text-amber-600 dark:peer-checked:text-amber-500">{t('login.roleDriver')}</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('login.emailLabel')}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all font-medium hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                  placeholder={t('login.emailPlaceholder')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('login.passwordLabel')}</label>
                {!isSignUp && <a href="#" className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors">{t('login.forgotPassword')}</a>}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all font-medium hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                  placeholder={t('login.passwordPlaceholder')}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-lg py-4 rounded-2xl transition-all mt-4 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {isLoading ? t('login.btnProcessing') : (isSignUp ? t('login.btnSignup') : t('login.btnLogin'))}
              {!isLoading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-10 text-center font-medium text-slate-500">
            {isSignUp ? t('login.hasAccount') : t('login.noAccount')}
            <button 
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-black ml-1 transition-colors hover:underline underline-offset-4"
            >
              {isSignUp ? t('login.linkLogin') : t('login.linkSignup')}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
