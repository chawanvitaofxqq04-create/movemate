"use client";

import { LayoutDashboard, Users, Truck, Settings, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { name: "ภาพรวมระบบ", href: "/admin", icon: LayoutDashboard },
    { name: "จัดการงานขนส่ง", href: "/admin/bookings", icon: Truck },
    { name: "จัดการผู้ใช้งาน", href: "/admin/users", icon: Users },
    { name: "ตั้งค่าระบบ", href: "#", icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f8fafc] dark:bg-slate-950 font-sans">
      
      {/* Admin Horizontal Navigation */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-4 py-4 md:py-0 overflow-x-auto hide-scrollbar">
            
            <div className="flex items-center gap-2 mr-6 text-slate-800 dark:text-white shrink-0 py-4 hidden md:flex">
              <Shield className="text-blue-600" size={24} />
              <span className="font-black text-xl tracking-tight">ระบบหลังบ้าน</span>
            </div>

            <div className="flex gap-1 md:gap-4 shrink-0">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.name} 
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-3 md:py-5 border-b-2 transition-all font-bold text-sm ${
                      isActive 
                        ? "border-blue-600 text-blue-600" 
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <item.icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </div>

          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}
