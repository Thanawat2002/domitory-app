export type RoomType = 'single' | 'double' | 'studio'
export type WaterBillingType = 'flat' | 'meter' | 'per_unit'
export type ElectricBillingType = 'flat' | 'meter' | 'per_unit'
export type ParkingType = 'free' | 'paid' | 'none'
export type LaundryType = 'in_room' | 'shared' | 'none'
export type TransportMode = 'driving' | 'walking' | 'transit'

export interface WaterBilling {
  type: WaterBillingType
  flatAmount?: number     // บาท/เดือน
  perUnitRate?: number    // บาท/ยูนิต
  estimatedMonthly?: number
}

export interface ElectricBilling {
  type: ElectricBillingType
  flatAmount?: number
  perUnitRate?: number    // บาท/ยูนิต (มาตรฐาน MEA ~4.18 บาท/ยูนิต)
  estimatedMonthly?: number
}

export interface Dormitory {
  id: string
  name: string
  address: string
  district: string        // ย่าน/เขต
  lat: number
  lng: number
  images: string[]
  phone?: string
  website?: string
  lineId?: string

  // ราคาและประเภทห้อง
  rentPerMonth: number    // บาท
  roomType: RoomType
  roomSizeSqm?: number

  // ค่าใช้จ่ายเพิ่มเติม
  water: WaterBilling
  electric: ElectricBilling
  internetFee: number | null   // null = ฟรี
  parkingCar: { available: boolean; type: ParkingType; feePerMonth?: number }
  parkingMotorcycle: { available: boolean; type: ParkingType; feePerMonth?: number }

  // สิ่งอำนวยความสะดวกในห้อง
  amenities: {
    airConditioner: boolean
    fan: boolean
    furniture: boolean      // เตียง, โต๊ะ, ตู้
    refrigerator: boolean
    microwave: boolean
    privateBathroom: boolean
    waterHeater: boolean
    tv: boolean
    wardrobe: boolean
  }

  // อินเตอร์เน็ต
  wifi: boolean
  wifiSpeedMbps?: number

  // ความปลอดภัย
  security: {
    guard24h: boolean
    cctv: boolean
    keycard: boolean
    fingerprint: boolean
  }

  // กฎ
  petsAllowed: boolean
  laundry: LaundryType
  nearbyConvenience: boolean
  nearbyPublicTransport: boolean
  publicTransportDetails?: string   // เช่น "ใกล้ BTS อ่อนนุช 500ม."

  // metadata
  availableRooms?: number
  lastUpdated: string
}

export interface ReferenceLocation {
  id: string
  label: string           // เช่น "ออฟฟิศ", "มหาวิทยาลัย"
  address: string
  lat: number
  lng: number
}

export interface DistanceResult {
  dormId: string
  refId: string
  distanceKm: number
  durationMinutes: number
  mode: TransportMode
}

export interface TrueCostBreakdown {
  dormId: string
  rent: number
  waterEstimate: number
  electricEstimate: number
  internet: number
  parkingCar: number
  parkingMotorcycle: number
  transportCost: number   // ค่าเดินทาง/เดือน (user input)
  total: number
}

export interface FilterState {
  search: string
  priceMin: number
  priceMax: number
  roomTypes: RoomType[]
  maxDistanceKm: number
  amenities: Partial<Dormitory['amenities']>
  wifi: boolean | null
  petsAllowed: boolean | null
  nearbyPublicTransport: boolean | null
  parkingCar: boolean | null
  parkingMotorcycle: boolean | null
}

export interface CompareItem {
  dormId: string
}
