import { type ClassValue, clsx } from 'clsx'
import { Dormitory, TrueCostBreakdown } from '@/types/dormitory'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} ม.`
  return `${km.toFixed(1)} กม.`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} นาที`
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return m > 0 ? `${h} ชม. ${m} นาที` : `${h} ชม.`
}

export function getRoomTypeLabel(type: Dormitory['roomType']): string {
  const labels = { single: 'เดี่ยว', double: 'คู่', studio: 'สตูดิโอ' }
  return labels[type]
}

export function getWaterBillingLabel(dorm: Dormitory): string {
  const { water } = dorm
  if (water.type === 'flat') return `เหมาจ่าย ${formatBaht(water.flatAmount!)}/เดือน`
  if (water.type === 'per_unit') return `${water.perUnitRate} บาท/ยูนิต`
  return 'ตามมิเตอร์การประปา'
}

export function getElectricBillingLabel(dorm: Dormitory): string {
  const { electric } = dorm
  if (electric.type === 'flat') return `เหมาจ่าย ${formatBaht(electric.flatAmount!)}/เดือน`
  if (electric.type === 'per_unit') return `${electric.perUnitRate} บาท/ยูนิต`
  return 'ตามมิเตอร์ MEA/PEA'
}

export function calculateTrueCost(
  dorm: Dormitory,
  transportCostPerMonth: number,
  includeCarParking: boolean,
  includeMotoParking: boolean,
): TrueCostBreakdown {
  const water = dorm.water.estimatedMonthly ?? 0
  const electric = dorm.electric.estimatedMonthly ?? 0
  const internet = dorm.internetFee ?? 0
  const parkingCar =
    includeCarParking && dorm.parkingCar.type === 'paid'
      ? (dorm.parkingCar.feePerMonth ?? 0)
      : 0
  const parkingMoto =
    includeMotoParking && dorm.parkingMotorcycle.type === 'paid'
      ? (dorm.parkingMotorcycle.feePerMonth ?? 0)
      : 0

  const total = dorm.rentPerMonth + water + electric + internet + parkingCar + parkingMoto + transportCostPerMonth

  return {
    dormId: dorm.id,
    rent: dorm.rentPerMonth,
    waterEstimate: water,
    electricEstimate: electric,
    internet,
    parkingCar,
    parkingMotorcycle: parkingMoto,
    transportCost: transportCostPerMonth,
    total,
  }
}

// Haversine formula for approximate distance
export function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function roomTypeColor(type: Dormitory['roomType']): string {
  const colors = {
    single: 'bg-blue-100 text-blue-700',
    double: 'bg-purple-100 text-purple-700',
    studio: 'bg-emerald-100 text-emerald-700',
  }
  return colors[type]
}
