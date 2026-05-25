"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchOSRMRoute, getPositionAlongPath } from "@/utils/routeUtils";

// Fix Leaflet's default icon issue if needed, but we'll use divIcons anyway
const createIcon = (colorClass: string, svgPath: string) => L.divIcon({
  className: "bg-transparent border-none",
  html: `<div class="w-10 h-10 rounded-full ${colorClass} text-white flex items-center justify-center shadow-xl border-[3px] border-white relative z-10">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${svgPath}</svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const pickupIcon = createIcon("bg-slate-700", `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>`);
const dropoffIcon = createIcon("bg-blue-600", `<polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>`);
const truckIcon = createIcon("bg-amber-400 text-slate-900", `<path d="M10 17h4V5H2v12h3"></path><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h2"></path><path d="M14 17h1"></path><circle cx="7.5" cy="17.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle>`);

interface TrackingMapProps {
  pickup: [number, number];
  dropoff: [number, number];
}

export default function TrackingMap({ pickup, dropoff }: TrackingMapProps) {
  const [truckPos, setTruckPos] = useState<[number, number]>(pickup);
  const [progress, setProgress] = useState(0);
  const [routePath, setRoutePath] = useState<[number, number][]>([]);

  // Fetch real route
  useEffect(() => {
    fetchOSRMRoute(pickup, dropoff).then(setRoutePath);
  }, [pickup, dropoff]);

  // Simulate truck movement
  useEffect(() => {
    if (routePath.length === 0) return; // Wait for route fetch

    const duration = 15000; // 15 seconds to travel
    const updateInterval = 50; // update every 50ms
    const steps = duration / updateInterval;
    
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep > steps) {
        clearInterval(interval);
        return;
      }
      
      const t = currentStep / steps;
      const easeInOut = t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      
      const currentPos = getPositionAlongPath(routePath, easeInOut);
      
      setTruckPos(currentPos);
      setProgress(easeInOut * 100);
    }, updateInterval);

    return () => clearInterval(interval);
  }, [routePath]);

  // Calculate center between pickup and dropoff
  const centerLat = (pickup[0] + dropoff[0]) / 2;
  const centerLng = (pickup[1] + dropoff[1]) / 2;

  // Calculate bounds to fit both markers
  const bounds = L.latLngBounds([pickup, dropoff]);
  // Add some padding to bounds
  const paddedBounds = bounds.pad(0.2);

  return (
    <div className="w-full h-full relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      <MapContainer 
        bounds={paddedBounds}
        zoomControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Route Line */}
        {routePath.length > 0 && (
          <Polyline 
            positions={routePath} 
            color="#2563eb" 
            weight={5} 
            opacity={0.8} 
          />
        )}

        <Marker position={pickup} icon={pickupIcon}>
          <Popup className="font-sans font-bold">จุดรับสินค้า</Popup>
        </Marker>
        
        <Marker position={dropoff} icon={dropoffIcon}>
          <Popup className="font-sans font-bold text-blue-600">จุดส่งสินค้า</Popup>
        </Marker>

        <Marker position={truckPos} icon={truckIcon}>
          <Popup className="font-sans font-bold text-amber-600">กำลังเดินทาง ({Math.round(progress)}%)</Popup>
        </Marker>
      </MapContainer>
      
      {/* Progress Overlay */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-white/90 backdrop-blur-md dark:bg-slate-900/90 rounded-2xl p-4 shadow-lg border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">สถานะการจัดส่ง</span>
            <span className="text-sm font-black text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 rounded-full transition-all duration-75"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
