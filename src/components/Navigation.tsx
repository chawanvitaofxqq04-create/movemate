"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Package, Wallet, User, LogOut } from "lucide-react";
import { supabase } from "@/utils/supabase/client";

interface NavItem {
  name: string;
  href: string;
  icon: any;
}

const customerNav: NavItem[] = [
  { name: "หน้าแรก", href: "/customer", icon: Home },
  { name: "งานของฉัน", href: "/customer/orders", icon: Package },
  { name: "โปรไฟล์", href: "/customer/profile", icon: User },
];

const driverNav: NavItem[] = [
  { name: "กระดานงาน", href: "/driver", icon: Home },
  { name: "งานของฉัน", href: "/driver/orders", icon: Package },
  { name: "รายได้", href: "/driver/earnings", icon: Wallet },
  { name: "โปรไฟล์", href: "/driver/profile", icon: User },
];

export function Sidebar({ role }: { role: 'customer' | 'driver' }) {
  const pathname = usePathname();
  const navItems = role === 'customer' ? customerNav : driverNav;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-black tracking-tight text-brand-primary">
          MOVEMATE
          <span className="text-sm font-medium text-slate-500 block">
            {role === 'customer' ? 'Customer Portal' : 'Driver Portal'}
          </span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? "bg-brand-primary text-white font-bold shadow-md shadow-brand-primary/20" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white font-medium"
              }`}
            >
              <Icon size={20} className={isActive ? "text-brand-primary" : ""} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-600 font-medium transition-colors"
        >
          <LogOut size={20} />
          ออกจากระบบ
        </button>
      </div>
    </div>
  );
}

export function BottomTabBar({ role }: { role: 'customer' | 'driver' }) {
  const pathname = usePathname();
  const navItems = role === 'customer' ? customerNav : driverNav;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-safe z-50">
      <div className="flex justify-around items-center px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center p-2 min-w-[64px] ${
                isActive ? "text-brand-primary" : "text-slate-500"
              }`}
            >
              <Icon size={24} className={isActive ? "fill-brand-primary/20" : ""} />
              <span className={`text-[10px] mt-1 ${isActive ? "font-bold" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
