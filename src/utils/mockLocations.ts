// src/utils/mockLocations.ts

// Bangkok central area roughly: Lat 13.7, Lng 100.5
// We will generate pseudo-random coordinates based on a string hash so it's consistent per address

import { parseAddressAndCoords } from "./addressUtils";

function hashString(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
}

export function getMockCoordinates(address: string, isPickup: boolean): [number, number] {
  const { coords } = parseAddressAndCoords(address);
  if (coords) return coords;
  const hash = hashString(address + (isPickup ? "_pickup" : "_dropoff"));
  
  // Use the hash to generate an offset from a central point in Bangkok
  // Central BKK roughly: 13.7563, 100.5018
  // Add a small offset based on the hash (-0.05 to +0.05 degrees roughly ~5km radius)
  const latOffset = (hash % 100) / 2000;
  const lngOffset = ((hash >> 8) % 100) / 2000;

  return [13.7563 + latOffset, 100.5018 + lngOffset];
}
