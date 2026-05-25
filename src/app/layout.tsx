import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";
import { TopNavbar } from "@/components/TopNavbar";

const kanit = Kanit({
  weight: ['300', '400', '500', '700', '900'],
  subsets: ['thai', 'latin'],
  variable: '--font-kanit',
});

export const metadata: Metadata = {
  title: "MoveMate - แพลตฟอร์มขนส่งระดับองค์กร",
  description: "ระบบจับคู่งานขนส่งและโลจิสติกส์ยุคใหม่ เชื่อมต่อผู้ใช้และคนขับอย่างรวดเร็ว",
};

import { getDictionary, getLocale } from "@/utils/i18n";
import { LanguageProvider } from "@/i18n/LanguageContext";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const dictionary = await getDictionary();

  return (
    <html lang="th">
      <body
        className={`${kanit.variable} font-sans antialiased min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50`}
        suppressHydrationWarning
      >
        <LanguageProvider initialLocale={locale} dictionary={dictionary}>
          {/* We use TopNavbar as the global header for all pages */}
          <TopNavbar />
          
          <main className="flex-1 flex flex-col relative w-full">
            {children}
          </main>
          
          <footer className="bg-slate-900 text-slate-400 py-10 mt-auto">
            <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xl font-black italic tracking-wider text-white mr-2">MOVEMATE</span>
                <span className="text-sm">© {new Date().getFullYear()} สงวนลิขสิทธิ์</span>
              </div>
              <div className="flex gap-6 text-sm">
                <a href="#" className="hover:text-white transition-colors">เงื่อนไขการใช้งาน</a>
                <a href="#" className="hover:text-white transition-colors">นโยบายความเป็นส่วนตัว</a>
                <a href="#" className="hover:text-white transition-colors">ติดต่อเรา</a>
              </div>
            </div>
          </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
