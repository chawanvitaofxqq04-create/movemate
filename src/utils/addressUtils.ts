// src/utils/addressUtils.ts

export function formatAddressWithCoords(lat: number, lng: number, address: string) {
  return `[${lat.toFixed(5)},${lng.toFixed(5)}] ${address}`;
}

export function parseAddressAndCoords(rawAddress: string): { address: string, coords: [number, number] | null } {
  if (!rawAddress) return { address: "", coords: null };
  const match = rawAddress.match(/^\[([-\d.]+),([-\d.]+)\]\s+(.*)$/);
  if (match) {
    return {
      coords: [parseFloat(match[1]), parseFloat(match[2])],
      address: match[3]
    };
  }
  return { address: rawAddress, coords: null };
}

export function cleanAddress(rawAddress: string): string {
  return parseAddressAndCoords(rawAddress).address;
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=th`);
    const data = await res.json();
    if (data && data.display_name) {
      // Clean up the name a bit to make it concise
      const parts = data.display_name.split(', ');
      return parts.slice(0, 3).join(', '); // Return first 3 parts
    }
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch (error) {
    console.error("Geocoding failed", error);
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; 
  return Math.round(d * 1.4); // Multiply by 1.4 to simulate road distance and round
}
