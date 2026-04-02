import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ---- Type mapping helpers (camelCase <-> snake_case) ----

import { Dormitory } from '@/types/dormitory'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToDormitory(row: any): Dormitory {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    district: row.district,
    lat: row.lat,
    lng: row.lng,
    images: row.images ?? [],
    phone: row.phone ?? undefined,
    website: row.website ?? undefined,
    lineId: row.line_id ?? undefined,
    rentPerMonth: row.rent_per_month,
    roomType: row.room_type,
    roomSizeSqm: row.room_size_sqm ?? undefined,
    water: row.water,
    electric: row.electric,
    internetFee: row.internet_fee,
    parkingCar: row.parking_car,
    parkingMotorcycle: row.parking_motorcycle,
    amenities: row.amenities,
    wifi: row.wifi,
    wifiSpeedMbps: row.wifi_speed_mbps ?? undefined,
    security: row.security,
    petsAllowed: row.pets_allowed,
    laundry: row.laundry,
    nearbyConvenience: row.nearby_convenience,
    nearbyPublicTransport: row.nearby_public_transport,
    publicTransportDetails: row.public_transport_details ?? undefined,
    availableRooms: row.available_rooms ?? undefined,
    lastUpdated: row.last_updated,
  }
}

export function dormitoryToRow(dorm: Omit<Dormitory, 'lastUpdated'> & { lastUpdated?: string }) {
  return {
    id: dorm.id,
    name: dorm.name,
    address: dorm.address,
    district: dorm.district,
    lat: dorm.lat,
    lng: dorm.lng,
    images: dorm.images,
    phone: dorm.phone ?? null,
    website: dorm.website ?? null,
    line_id: dorm.lineId ?? null,
    rent_per_month: dorm.rentPerMonth,
    room_type: dorm.roomType,
    room_size_sqm: dorm.roomSizeSqm ?? null,
    water: dorm.water,
    electric: dorm.electric,
    internet_fee: dorm.internetFee,
    parking_car: dorm.parkingCar,
    parking_motorcycle: dorm.parkingMotorcycle,
    amenities: dorm.amenities,
    wifi: dorm.wifi,
    wifi_speed_mbps: dorm.wifiSpeedMbps ?? null,
    security: dorm.security,
    pets_allowed: dorm.petsAllowed,
    laundry: dorm.laundry,
    nearby_convenience: dorm.nearbyConvenience,
    nearby_public_transport: dorm.nearbyPublicTransport,
    public_transport_details: dorm.publicTransportDetails ?? null,
    available_rooms: dorm.availableRooms ?? null,
    last_updated: dorm.lastUpdated ?? new Date().toISOString().split('T')[0],
  }
}
