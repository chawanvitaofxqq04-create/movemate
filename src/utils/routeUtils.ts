// src/utils/routeUtils.ts

export async function fetchOSRMRoute(pickup: [number, number], dropoff: [number, number]): Promise<[number, number][]> {
  try {
    // OSRM expects: lon,lat;lon,lat
    const url = `https://router.project-osrm.org/route/v1/driving/${pickup[1]},${pickup[0]};${dropoff[1]},${dropoff[0]}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.routes && data.routes.length > 0) {
      // OSRM returns coordinates as [lon, lat], Leaflet expects [lat, lon]
      return data.routes[0].geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]] as [number, number]);
    }
  } catch(e) {
    console.error("OSRM Route fetch error:", e);
  }
  return [pickup, dropoff]; // fallback to straight line
}

// Helper to interpolate position along a multi-point path based on progress (0 to 1)
export function getPositionAlongPath(path: [number, number][], progress: number): [number, number] {
  if (path.length === 0) return [0,0];
  if (path.length === 1 || progress <= 0) return path[0];
  if (progress >= 1) return path[path.length - 1];

  const segments = [];
  let totalLength = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const p1 = path[i];
    const p2 = path[i+1];
    // Simple Pythagorean distance is enough for interpolation over short segments
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const len = Math.sqrt(dx*dx + dy*dy);
    segments.push({ len, p1, p2 });
    totalLength += len;
  }

  if (totalLength === 0) return path[0];

  const targetLength = totalLength * progress;
  let currentLength = 0;

  for (const seg of segments) {
    if (currentLength + seg.len >= targetLength) {
      const segmentProgress = seg.len === 0 ? 0 : (targetLength - currentLength) / seg.len;
      const lat = seg.p1[0] + (seg.p2[0] - seg.p1[0]) * segmentProgress;
      const lng = seg.p1[1] + (seg.p2[1] - seg.p1[1]) * segmentProgress;
      return [lat, lng];
    }
    currentLength += seg.len;
  }
  return path[path.length - 1];
}
