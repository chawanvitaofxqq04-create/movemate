"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchOSRMRoute } from "@/utils/routeUtils";

const createIcon = (colorClass: string, svgPath: string) => L.divIcon({
  className: "bg-transparent border-none",
  html: `<div class="w-10 h-10 rounded-full ${colorClass} text-white flex items-center justify-center shadow-xl border-[3px] border-white relative z-10 transition-transform hover:scale-110 cursor-pointer">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${svgPath}</svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40], // Point to the bottom
});

const pickupIcon = createIcon("bg-slate-700", `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>`);
const dropoffIcon = createIcon("bg-blue-600", `<polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>`);

interface Props {
  pickupCoords: [number, number] | null;
  dropoffCoords: [number, number] | null;
  activeSelection: 'pickup' | 'dropoff';
  onLocationSelect: (lat: number, lng: number) => void;
}

function MapClickHandler({ activeSelection, onLocationSelect }: { activeSelection: 'pickup'|'dropoff', onLocationSelect: (lat: number, lng: number)=>void }) {
  useMapEvents({
    click(e) {
      let lng = e.latlng.lng % 360;
      if (lng > 180) lng -= 360;
      if (lng < -180) lng += 360;
      
      // Prevent selecting outside roughly Thailand bounds
      if (e.latlng.lat < 5 || e.latlng.lat > 21 || lng < 97 || lng > 106) {
        alert("ขออภัยค่ะ กรุณาเลือกจุดรับ-ส่ง ภายในประเทศไทยเท่านั้นค่ะ");
        return;
      }
      onLocationSelect(e.latlng.lat, lng);
    },
  });
  return null;
}

function MapFitter({ pickupCoords, dropoffCoords }: { pickupCoords: [number, number] | null, dropoffCoords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (pickupCoords && dropoffCoords) {
      const bounds = L.latLngBounds([pickupCoords, dropoffCoords]);
      map.fitBounds(bounds.pad(0.2));
    } else if (pickupCoords) {
      map.setView(pickupCoords, 13);
    } else if (dropoffCoords) {
      map.setView(dropoffCoords, 13);
    } else {
      map.setView([13.7563, 100.5018], 12);
    }
  }, [pickupCoords, dropoffCoords, map]);
  return null;
}

export default function BookingMapInner({ pickupCoords, dropoffCoords, activeSelection, onLocationSelect }: Props) {
  // Center of Thailand / Bangkok roughly
  const defaultCenter: [number, number] = [13.7563, 100.5018];
  
  const initialCenter = pickupCoords || dropoffCoords || defaultCenter;
  const [routePath, setRoutePath] = useState<[number, number][]>([]);

  useEffect(() => {
    if (pickupCoords && dropoffCoords) {
      fetchOSRMRoute(pickupCoords, dropoffCoords).then(path => setRoutePath(path));
    } else {
      setRoutePath([]);
    }
  }, [pickupCoords, dropoffCoords]);

  return (
    <div className="w-full h-full relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner group">
      <MapContainer 
        center={initialCenter}
        zoom={pickupCoords || dropoffCoords ? 13 : 11}
        minZoom={5}
        maxBounds={[
          [5.0, 97.0],   // South West Thailand roughly
          [21.0, 106.0]  // North East Thailand roughly
        ]}
        maxBoundsViscosity={1.0}
        className="w-full h-full z-0 cursor-crosshair"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          noWrap={true}
        />
        
        <MapClickHandler activeSelection={activeSelection} onLocationSelect={onLocationSelect} />
        <MapFitter pickupCoords={pickupCoords} dropoffCoords={dropoffCoords} />

        {routePath.length > 0 && (
          <Polyline 
            positions={routePath} 
            color="#2563eb" 
            weight={5}
            opacity={0.8}
          />
        )}

        {pickupCoords && (
          <Marker position={pickupCoords} icon={pickupIcon}>
            <Popup className="font-sans font-bold">จุดรับสินค้า</Popup>
          </Marker>
        )}
        
        {dropoffCoords && (
          <Marker position={dropoffCoords} icon={dropoffIcon}>
            <Popup className="font-sans font-bold text-blue-600">จุดส่งสินค้า</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
