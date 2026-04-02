export interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
  type: string
  importance: number
}

export async function geocodeAddress(query: string): Promise<NominatimResult[]> {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '5',
    countrycodes: 'th',
    'accept-language': 'th,en',
  })
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { 'User-Agent': 'DormitoryComparisonApp/1.0' },
  })
  if (!res.ok) throw new Error('Geocoding failed')
  return res.json()
}

export interface OSRMRoute {
  distanceMeters: number
  durationSeconds: number
}

export async function getRouteDistance(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  profile: 'driving' | 'walking' | 'cycling' = 'driving',
): Promise<OSRMRoute> {
  const url = `https://router.project-osrm.org/route/v1/${profile}/${fromLng},${fromLat};${toLng},${toLat}?overview=false`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Routing failed')
  const data = await res.json()
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No route found')
  return {
    distanceMeters: data.routes[0].distance,
    durationSeconds: data.routes[0].duration,
  }
}
