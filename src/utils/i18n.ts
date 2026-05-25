import { cookies } from 'next/headers';

const dictionaries = {
  th: () => import('@/dictionaries/th.json').then((module) => module.default),
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
};

export const getDictionary = async () => {
  const cookieStore = await cookies();
  const locale = cookieStore.get('NEXT_LOCALE')?.value || 'th';
  return dictionaries[locale as keyof typeof dictionaries]();
};

export const getLocale = async () => {
  const cookieStore = await cookies();
  return cookieStore.get('NEXT_LOCALE')?.value || 'th';
};
