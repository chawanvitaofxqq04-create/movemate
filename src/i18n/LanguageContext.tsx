"use client";

import React, { createContext, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';

type LanguageContextType = {
  locale: string;
  setLocale: (locale: string) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ 
  children, 
  initialLocale,
  dictionary 
}: { 
  children: React.ReactNode; 
  initialLocale: string;
  dictionary: Record<string, any>;
}) {
  const [locale, setLocaleState] = useState(initialLocale);
  const router = useRouter();

  const setLocale = (newLocale: string) => {
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
    setLocaleState(newLocale);
    router.refresh();
  };

  const t = (key: string) => {
    const keys = key.split('.');
    let val: any = dictionary;
    for (const k of keys) {
      val = val?.[k];
      if (val === undefined) break;
    }
    return val || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
