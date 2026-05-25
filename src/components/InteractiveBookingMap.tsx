"use client";

import dynamic from 'next/dynamic';

const BookingMapInner = dynamic(() => import('./BookingMapInner'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-100 dark:bg-slate-900 animate-pulse rounded-3xl flex items-center justify-center border border-slate-200 dark:border-slate-800">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <div className="w-8 h-8 rounded-full border-4 border-slate-300 border-t-blue-600 animate-spin"></div>
        <p className="font-bold text-sm">กำลังโหลดแผนที่...</p>
      </div>
    </div>
  )
});

interface Props {
  pickupCoords: [number, number] | null;
  dropoffCoords: [number, number] | null;
  activeSelection: 'pickup' | 'dropoff';
  onLocationSelect: (lat: number, lng: number) => void;
}

export default function InteractiveBookingMap(props: Props) {
  return <BookingMapInner {...props} />;
}
